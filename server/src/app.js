import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { optionalAuth } from './middleware/auth.middleware.js';
import authRoutes from './routes/auth.routes.js';
import eventsRoutes from './routes/events.routes.js';
import postsRoutes from './routes/posts.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import moderationRoutes from './routes/moderation.routes.js';
import usersRoutes from './routes/users.routes.js';
import communitiesRoutes from './routes/communities.routes.js';
import threadsRoutes from './routes/threads.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The app is built here and started in index.js, so tests can use it too
const app = express();

app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

// A few basic security headers
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'no-referrer');
  next();
});

// CORS_ORIGIN can hold one or more allowed website addresses, separated by commas.
// If it is not set, any website may call the API (fine for local development).
const origins = (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors(origins.length ? { origin: origins } : undefined));
app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'truestory-api' });
});

// Everything below knows who the current user is (or that nobody is logged in)
app.use(optionalAuth);

app.use('/auth', authRoutes);
app.use('/events', eventsRoutes);
app.use('/posts', postsRoutes);
app.use('/reports', reportsRoutes);
app.use('/moderation', moderationRoutes);
app.use('/users', usersRoutes);
app.use('/communities', communitiesRoutes);
app.use('/threads', threadsRoutes);

// Optionally serve the built website from the same server (single-service hosting)
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (process.env.SERVE_CLIENT === 'true' && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
} else {
  app.get('/', (req, res) => {
    res.json({ service: 'truestory-api', try: ['/health', '/events', '/communities'] });
  });
}

// Unknown address
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Any error: bad JSON from the client, or a bug on our side
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

export default app;
