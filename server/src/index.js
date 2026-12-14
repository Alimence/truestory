import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { optionalAuth } from './middleware/auth.middleware.js';
import authRoutes from './routes/auth.routes.js';
import eventsRoutes from './routes/events.routes.js';
import postsRoutes from './routes/posts.routes.js';

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in server/.env. See .env.example.');
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'truestory-api' });
});

// Everything below knows who the current user is (or that nobody is logged in)
app.use(optionalAuth);

app.use('/auth', authRoutes);
app.use('/events', eventsRoutes);
app.use('/posts', postsRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`TrueStory API running on http://localhost:${PORT}`);
});