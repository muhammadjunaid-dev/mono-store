import { z } from 'zod';

export const addCartItemSchema = z.object({
    productId: z.number().int().positive().max(2147483647),
    quantity: z.number().int().min(1).max(99).default(1),
});

export const updateCartItemSchema = z.object({
    quantity: z.number().int().min(1).max(99),
});
