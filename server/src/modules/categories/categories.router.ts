import { Router } from 'express';
import * as controller from './categories.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireAdmin } from '../../middlewares/admin.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { createCategorySchema, updateCategorySchema } from './categories.schema';

const router = Router();

router.get('/', controller.getAll);
router.get('/:slug', controller.getBySlug);
router.post('/', authenticate, requireAdmin, validate(createCategorySchema), controller.create);
router.patch('/:id', authenticate, requireAdmin, validate(updateCategorySchema), controller.update);
router.delete('/:id', authenticate, requireAdmin, controller.remove);

export default router;
