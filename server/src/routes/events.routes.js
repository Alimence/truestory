import { Router } from 'express';
import { getEvent, getEventPosts } from '../controllers/events.controller.js';
import { createPost } from '../controllers/posts.controller.js';

const router = Router();

router.get('/:id', getEvent);
router.get('/:id/posts', getEventPosts);
router.post('/:id/posts', createPost);

export default router;