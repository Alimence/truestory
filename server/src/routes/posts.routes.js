import { Router } from 'express';
import { votePost } from '../controllers/votes.controller.js';
import { createAnswer } from '../controllers/posts.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/:id/vote', requireAuth, votePost);
router.post('/:id/answers', requireAuth, createAnswer);

export default router;
