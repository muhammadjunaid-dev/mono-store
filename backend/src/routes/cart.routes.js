import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { getCart, addCartItem, updateCartItem, deleteCartItem } from '../controllers/cart.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/', getCart);
router.post('/items', addCartItem);
router.patch('/items/:productId', updateCartItem);
router.delete('/items/:productId', deleteCartItem);

export default router;
