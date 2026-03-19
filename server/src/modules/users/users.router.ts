import { Router } from 'express';
import * as controller from './users.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import {
  updateProfileSchema,
  changePasswordSchema,
  createAddressSchema,
  updateAddressSchema,
} from './users.schema';

const router = Router();

router.use(authenticate);

router.get('/profile', controller.getProfile);
router.patch('/profile', validate(updateProfileSchema), controller.updateProfile);
router.patch('/password', validate(changePasswordSchema), controller.changePassword);
router.get('/addresses', controller.getAddresses);
router.post('/addresses', validate(createAddressSchema), controller.createAddress);
router.patch('/addresses/:id', validate(updateAddressSchema), controller.updateAddress);
router.delete('/addresses/:id', controller.deleteAddress);

export default router;
