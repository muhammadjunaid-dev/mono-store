import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { query } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
}

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
    helmet({
        frameguard: { action: 'deny' },
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'"],
                objectSrc: ["'none'"],
                frameAncestors: ["'none'"],
            },
        },
    })
);

app.use(
    cors({
        origin: process.env.CLIENT_URL || false,
        credentials: true,
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    })
);

app.use(express.json({ limit: '100kb' }));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later' },
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts, please try again later' },
});

app.use('/api/v1', apiLimiter);

app.get('/api/v1/health', async (req, res) => {
    try {
        await query('SELECT 1');
        return res.status(200).json({ success: true, status: 'ok' });
    } catch (err) {
        console.error(err);
        return res.status(503).json({ success: false, message: 'Database unavailable' });
    }
});

app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1', productRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/orders', orderRoutes);

app.use((req, res) => {
    return res.status(404).json({ success: false, message: 'Not found' });
});

app.use(errorHandler);

app.listen(PORT, '127.0.0.1', () => {
    console.log(`MONO Store API running on http://127.0.0.1:${PORT}`);
});
