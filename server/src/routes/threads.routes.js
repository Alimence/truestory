import { Router } from 'express';
import { getThread, createComment } from '../controllers/communities.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/:id', getThread);
router.post('/:id/comments', requireAuth, createComment);

export default router;
