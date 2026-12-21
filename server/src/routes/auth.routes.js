import { Router } from 'express';
import { register, login, me } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = Router();

// Slow down password guessing and mass sign-ups (per IP address)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 30,
});

router.post('/register', limiter, register);
router.post('/login', limiter, login);
router.get('/me', requireAuth, me);

export default router;
