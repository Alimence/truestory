import { Router } from 'express';
import { votePost } from '../controllers/votes.controller.js';

const router = Router();

router.post('/:id/vote', votePost);

export default router;