import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import eventsRoutes from './routes/events.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'truestory-api' });
});

app.use('/events', eventsRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`TrueStory API running on http://localhost:${PORT}`);
});