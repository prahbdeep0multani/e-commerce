import { Router } from 'express';
import * as controller from './products.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requireAdmin } from '../../middlewares/admin.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { createProductSchema, updateProductSchema, updateStockSchema } from './products.schema';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const router = Router();

router.get('/', controller.getAll);
router.get('/featured', controller.getFeatured);
router.get('/:slug', controller.getBySlug);
router.post('/', authenticate, requireAdmin, validate(createProductSchema), controller.create);
router.patch('/:id', authenticate, requireAdmin, validate(updateProductSchema), controller.update);
router.delete('/:id', authenticate, requireAdmin, controller.remove);
router.patch(
  '/:id/stock',
  authenticate,
  requireAdmin,
  validate(updateStockSchema),
  controller.updateStock,
);
router.post('/:id/images', authenticate, requireAdmin, upload.single('image'), controller.addImage);
router.delete('/:id/images/:imageId', authenticate, requireAdmin, controller.removeImage);

export default router;
