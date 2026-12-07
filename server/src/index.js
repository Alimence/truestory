import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { demoUser } from './middleware/auth.middleware.js';
import eventsRoutes from './routes/events.routes.js';
import votesRoutes from './routes/votes.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'truestory-api' });
});

// Everything below knows who the current user is
app.use(demoUser);

app.use('/events', eventsRoutes);
app.use('/posts', votesRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`TrueStory API running on http://localhost:${PORT}`);
});