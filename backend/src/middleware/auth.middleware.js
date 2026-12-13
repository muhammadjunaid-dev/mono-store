import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }

    try {
        const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });

        if (!decoded || typeof decoded !== 'object' || !decoded.sub || !decoded.email) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        req.user = {
            id: decoded.sub,
            email: decoded.email,
        };

        return next();
    } catch {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
}
