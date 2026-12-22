import { Router } from 'express';
import { getQueue, getHidden, resolve } from '../controllers/moderation.controller.js';
import { requireModerator } from '../middleware/auth.middleware.js';

const router = Router();

// Everything here is for moderators and admins only
router.use(requireModerator);

router.get('/queue', getQueue);
router.get('/hidden', getHidden);
router.post('/resolve', resolve);

export default router;
