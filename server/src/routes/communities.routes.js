import { Router } from 'express';
import {
  listCommunities,
  createCommunity,
  getCommunity,
  createThread,
} from '../controllers/communities.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', listCommunities);
router.post('/', requireAuth, createCommunity);
router.get('/:id', getCommunity);
router.post('/:id/threads', requireAuth, createThread);

export default router;
