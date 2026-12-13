import { query } from '../config/db.js';
import { addCartItemSchema, updateCartItemSchema } from '../schemas/cart.schema.js';

const MAX_PG_INT = 2147483647;

function parsePositiveIntId(rawValue) {
    if (typeof rawValue !== 'string' || !/^\d+$/.test(rawValue)) {
        return null;
    }
    const parsed = Number(rawValue);
    if (!Number.isSafeInteger(parsed) || parsed <= 0 || parsed > MAX_PG_INT) {
        return null;
    }
    return parsed;
}

async function getHydratedCart(userId) {
    const { rows: items } = await query(
        `SELECT
            ci.id,
            ci.product_id,
            ci.quantity,
            p.name,
            p.price,
            p.stock,
            p.image_url,
            c.name AS category_name,
            (ci.quantity * p.price) AS line_total
         FROM cart_items ci
         INNER JOIN products p ON ci.product_id = p.id
         INNER JOIN categories c ON p.category_id = c.id
         WHERE ci.user_id = $1
         ORDER BY ci.id ASC`,
        [userId]
    );

    let itemCount = 0;
    let totalCents = 0;

    for (const item of items) {
        itemCount += Number(item.quantity);
        totalCents += Math.round(Number(item.line_total) * 100);
    }

    return {
        items,
        itemCount,
        totalAmount: Number((totalCents / 100).toFixed(2)),
    };
}

export async function getCart(req, res, next) {
    try {
        const cart = await getHydratedCart(req.user.id);
        return res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (err) {
        return next(err);
    }
}

export async function addCartItem(req, res, next) {
    try {
        const { productId, quantity } = addCartItemSchema.parse(req.body);

        const productResult = await query(
            'SELECT id, stock FROM products WHERE id = $1',
            [productId]
        );

        const product = productResult.rows[0];
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        const existingResult = await query(
            'SELECT quantity FROM cart_items WHERE user_id = $1 AND product_id = $2',
            [req.user.id, productId]
        );

        const existingQty = existingResult.rows[0]?.quantity ?? 0;
        const newTotalQuantity = existingQty + quantity;

        if (product.stock < newTotalQuantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock',
            });
        }

        await query(
            `INSERT INTO cart_items (user_id, product_id, quantity)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, product_id)
             DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
            [req.user.id, productId, quantity]
        );

        const cart = await getHydratedCart(req.user.id);
        return res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (err) {
        return next(err);
    }
}

export async function updateCartItem(req, res, next) {
    try {
        const productId = parsePositiveIntId(req.params.productId);
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID',
            });
        }

        const { quantity } = updateCartItemSchema.parse(req.body);

        const productResult = await query(
            'SELECT id, stock FROM products WHERE id = $1',
            [productId]
        );

        const product = productResult.rows[0];
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock',
            });
        }

        const updateResult = await query(
            'UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3 RETURNING id',
            [quantity, req.user.id, productId]
        );

        if (updateResult.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found',
            });
        }

        const cart = await getHydratedCart(req.user.id);
        return res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (err) {
        return next(err);
    }
}

export async function deleteCartItem(req, res, next) {
    try {
        const productId = parsePositiveIntId(req.params.productId);
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID',
            });
        }

        await query(
            'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2',
            [req.user.id, productId]
        );

        const cart = await getHydratedCart(req.user.id);
        return res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (err) {
        return next(err);
    }
}
