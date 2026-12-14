import { Router } from 'express';
import { votePost } from '../controllers/votes.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/:id/vote', requireAuth, votePost);

export default router;