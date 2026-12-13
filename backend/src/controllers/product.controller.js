import { query } from '../config/db.js';
import { productQuerySchema } from '../schemas/product.schema.js';

const SORT_COLUMN_MAP = Object.freeze({
    name: 'p.name',
    price: 'p.price',
    stock: 'p.stock',
    created_at: 'p.created_at',
});

const SORT_ORDER_MAP = Object.freeze({
    asc: 'ASC',
    desc: 'DESC',
});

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

export async function getCategories(req, res, next) {
    try {
        const { rows: categories } = await query(
            'SELECT id, name, slug FROM categories ORDER BY name ASC'
        );

        return res.status(200).json({
            success: true,
            data: { categories },
        });
    } catch (err) {
        return next(err);
    }
}

export async function getProducts(req, res, next) {
    try {
        const { search, category, sortBy, sortOrder, page, limit } = productQuerySchema.parse(req.query);

        const conditions = [];
        const params = [];

        if (search) {
            params.push(`%${search}%`);
            const idx = params.length;
            conditions.push(`(p.name ILIKE $${idx} OR p.description ILIKE $${idx})`);
        }

        if (category) {
            params.push(category);
            conditions.push(`c.slug = $${params.length}`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const countResult = await query(
            `SELECT COUNT(*)::int AS total
             FROM products p
             INNER JOIN categories c ON p.category_id = c.id
             ${whereClause}`,
            params
        );

        const totalItems = countResult.rows[0]?.total ?? 0;
        const totalPages = Math.ceil(totalItems / limit);

        const orderColumn = SORT_COLUMN_MAP[sortBy];
        const orderDirection = SORT_ORDER_MAP[sortOrder];
        const offset = (page - 1) * limit;

        const limitIdx = params.length + 1;
        const offsetIdx = params.length + 2;

        const { rows: products } = await query(
            `SELECT
                p.id,
                p.name,
                p.description,
                p.price,
                p.stock,
                p.image_url,
                p.created_at,
                c.id AS category_id,
                c.name AS category_name,
                c.slug AS category_slug
             FROM products p
             INNER JOIN categories c ON p.category_id = c.id
             ${whereClause}
             ORDER BY ${orderColumn} ${orderDirection}, p.id ASC
             LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
            [...params, limit, offset]
        );

        return res.status(200).json({
            success: true,
            data: {
                products,
                pagination: {
                    page,
                    limit,
                    totalItems,
                    totalPages,
                },
            },
        });
    } catch (err) {
        return next(err);
    }
}

export async function getProductById(req, res, next) {
    try {
        const productId = parsePositiveIntId(req.params.id);
        if (!productId) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID',
            });
        }

        const { rows } = await query(
            `SELECT
                p.id,
                p.name,
                p.description,
                p.price,
                p.stock,
                p.image_url,
                p.created_at,
                c.id AS category_id,
                c.name AS category_name,
                c.slug AS category_slug
             FROM products p
             INNER JOIN categories c ON p.category_id = c.id
             WHERE p.id = $1`,
            [productId]
        );

        const product = rows[0];
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        return res.status(200).json({
            success: true,
            data: { product },
        });
    } catch (err) {
        return next(err);
    }
}
