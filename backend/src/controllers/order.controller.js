import { pool, query } from '../config/db.js';
import { checkoutSchema } from '../schemas/order.schema.js';

export async function checkout(req, res, next) {
    let shippingAddress;
    let paymentMethod;

    try {
        ({ shippingAddress, paymentMethod } = checkoutSchema.parse(req.body));
    } catch (err) {
        return next(err);
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const { rows: cartRows } = await client.query(
            `SELECT
                ci.product_id,
                ci.quantity,
                p.name AS product_name,
                p.price,
                p.stock,
                p.image_url
             FROM cart_items ci
             INNER JOIN products p ON ci.product_id = p.id
             WHERE ci.user_id = $1
             ORDER BY p.id ASC
             FOR UPDATE OF p`,
            [req.user.id]
        );

        if (cartRows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                success: false,
                message: 'Cart is empty',
            });
        }

        for (const item of cartRows) {
            if (item.stock < item.quantity) {
                await client.query('ROLLBACK');
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.product_name}`,
                });
            }
        }

        let totalCents = 0;
        for (const item of cartRows) {
            totalCents += Math.round(Number(item.price) * 100) * Number(item.quantity);
        }
        const totalAmount = Number((totalCents / 100).toFixed(2));

        const orderResult = await client.query(
            `INSERT INTO orders (user_id, total_amount, payment_status, payment_method, shipping_address)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [req.user.id, totalAmount, 'PAID', paymentMethod, shippingAddress]
        );
        const order = orderResult.rows[0];

        const items = [];
        for (const item of cartRows) {
            const itemResult = await client.query(
                `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
                [order.id, item.product_id, item.quantity, item.price]
            );

            items.push({
                ...itemResult.rows[0],
                name: item.product_name,
                image_url: item.image_url,
            });

            await client.query(
                'UPDATE products SET stock = stock - $1 WHERE id = $2',
                [item.quantity, item.product_id]
            );
        }

        await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);

        await client.query('COMMIT');

        return res.status(201).json({
            success: true,
            data: { order, items },
        });
    } catch (err) {
        try {
            await client.query('ROLLBACK');
        } catch {
            // Ignore rollback failure so original error reaches central error handler.
        }
        return next(err);
    } finally {
        client.release();
    }
}

export async function getOrders(req, res, next) {
    try {
        const { rows: orders } = await query(
            'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC, id DESC',
            [req.user.id]
        );

        if (orders.length === 0) {
            return res.status(200).json({
                success: true,
                data: { orders: [] },
            });
        }

        const orderIds = orders.map((order) => order.id);
        const { rows: orderItems } = await query(
            `SELECT
                oi.id,
                oi.order_id,
                oi.product_id,
                oi.quantity,
                oi.unit_price,
                p.name,
                p.image_url
             FROM order_items oi
             INNER JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ANY($1::int[])
             ORDER BY oi.id ASC`,
            [orderIds]
        );

        const itemsByOrderId = new Map();
        for (const item of orderItems) {
            if (!itemsByOrderId.has(item.order_id)) {
                itemsByOrderId.set(item.order_id, []);
            }
            itemsByOrderId.get(item.order_id).push(item);
        }

        const hydratedOrders = orders.map((order) => ({
            ...order,
            items: itemsByOrderId.get(order.id) ?? [],
        }));

        return res.status(200).json({
            success: true,
            data: { orders: hydratedOrders },
        });
    } catch (err) {
        return next(err);
    }
}
