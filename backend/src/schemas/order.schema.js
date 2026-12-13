import { z } from 'zod';

export const checkoutSchema = z.object({
    shippingAddress: z
        .string()
        .trim()
        .min(10, 'Shipping address must be at least 10 characters')
        .max(300, 'Shipping address must be at most 300 characters'),
    paymentMethod: z.enum(['MOCK_CARD', 'CASH_ON_DELIVERY']).default('MOCK_CARD'),
});
