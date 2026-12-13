import crypto from 'node:crypto';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { registerSchema, loginSchema } from '../schemas/auth.schema.js';

const BCRYPT_ROUNDS = 12;
// Precomputed random hash used for constant-time login failure when user does not exist.
const DUMMY_HASH = bcryptjs.hashSync(crypto.randomUUID(), BCRYPT_ROUNDS);

function signToken(user) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET environment variable is required');
    }

    return jwt.sign(
        { sub: user.id, email: user.email },
        secret,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        }
    );
}

// TODO(security): Consider adding OAuth providers, MFA, and leaked-password checks in a future phase.
export async function register(req, res, next) {
    try {
        const { name, email, password } = registerSchema.parse(req.body);
        const passwordHash = await bcryptjs.hash(password, BCRYPT_ROUNDS);

        const { rows } = await query(
            'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
            [name, email, passwordHash]
        );

        const user = rows[0];
        const token = signToken(user);

        return res.status(201).json({
            success: true,
            data: { user, token },
        });
    } catch (err) {
        return next(err);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = loginSchema.parse(req.body);

        const { rows } = await query(
            'SELECT id, name, email, password_hash FROM users WHERE email = $1',
            [email]
        );

        const user = rows[0];
        const hashToCompare = user ? user.password_hash : DUMMY_HASH;
        const isValid = await bcryptjs.compare(password, hashToCompare);

        if (!user || !isValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        const token = signToken(user);

        return res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
                token,
            },
        });
    } catch (err) {
        return next(err);
    }
}

export async function getMe(req, res, next) {
    try {
        const { rows } = await query(
            'SELECT id, name, email, created_at FROM users WHERE id = $1',
            [req.user.id]
        );

        const user = rows[0];
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized',
            });
        }

        return res.status(200).json({
            success: true,
            data: { user },
        });
    } catch (err) {
        return next(err);
    }
}
