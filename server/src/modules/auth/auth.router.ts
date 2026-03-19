import { Router } from 'express';
import * as controller from './auth.controller';
import { validate } from '../../middlewares/validate.middleware';
import { authenticate } from '../../middlewares/auth.middleware';
import { registerSchema, loginSchema } from './auth.schema';
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

const router = Router();

router.post('/register', limiter, validate(registerSchema), controller.register);
router.post('/login', limiter, validate(loginSchema), controller.login);
router.post('/logout', controller.logout);
router.post('/refresh', controller.refresh);
router.get('/me', authenticate, controller.getMe);

export default router;
