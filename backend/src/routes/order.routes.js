import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { checkout, getOrders } from '../controllers/order.controller.js';

const router = Router();

router.use(requireAuth);

router.post('/checkout', checkout);
router.get('/', getOrders);

export default router;
