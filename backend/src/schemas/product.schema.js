import { z } from 'zod';

export const productQuerySchema = z.object({
    search: z.string().trim().default(''),
    category: z.string().trim().default(''),
    sortBy: z.enum(['name', 'price', 'created_at', 'stock']).default('created_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(50).default(8),
});
