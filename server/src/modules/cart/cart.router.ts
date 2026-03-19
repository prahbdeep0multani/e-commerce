import { Router } from 'express';
import * as controller from './cart.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { addItemSchema, updateItemSchema } from './cart.schema';

const router = Router();

router.use(authenticate);

router.get('/', controller.getCart);
router.post('/items', validate(addItemSchema), controller.addItem);
router.patch('/items/:productId', validate(updateItemSchema), controller.updateItem);
router.delete('/items/:productId', controller.removeItem);
router.delete('/', controller.clearCart);

export default router;
