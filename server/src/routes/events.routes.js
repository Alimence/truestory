import { Router } from 'express';
import {
  listEvents,
  createEvent,
  getEvent,
  getEventPosts,
} from '../controllers/events.controller.js';
import { createPost } from '../controllers/posts.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', listEvents);
router.post('/', requireAuth, createEvent);
router.get('/:id', getEvent);
router.get('/:id/posts', getEventPosts);
router.post('/:id/posts', requireAuth, createPost);

export default router;
