import { Router } from 'express';
import * as controller from './orders.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireAdmin } from '../../middlewares/admin.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { checkoutSchema, updateOrderStatusSchema } from './orders.schema';

const router = Router();

router.use(authenticate);

// Admin routes first — must precede /:id to avoid route shadowing
router.get('/admin/stats', requireAdmin, controller.getDashboardStats);
router.get('/admin/all', requireAdmin, controller.getAllOrders);
router.get('/admin/:id', requireAdmin, controller.getOrderAdmin);
router.patch(
  '/admin/:id/status',
  requireAdmin,
  validate(updateOrderStatusSchema),
  controller.updateOrderStatus,
);

// Customer routes
router.post('/checkout', validate(checkoutSchema), controller.checkout);
router.get('/', controller.getOrders);
router.get('/:id', controller.getOrder);
router.post('/:id/cancel', controller.cancelOrder);

export default router;
