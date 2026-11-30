import { Router } from 'express';
import { getEvent, getEventPosts } from '../controllers/events.controller.js';

const router = Router();

router.get('/:id', getEvent);
router.get('/:id/posts', getEventPosts);

export default router;