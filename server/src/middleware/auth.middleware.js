import db from '../db/database.js';

// TEMPORARY: picks the "logged in" user from a header.
// Real login (Step 7) will replace this file but keep the same result:
// every request gets a req.user with an id and a username.
export function demoUser(req, res, next) {
  const id = Number(req.get('x-demo-user')) || 1;
  const user = db.prepare('SELECT id, username FROM users WHERE id = ?').get(id);

  if (!user) return res.status(401).json({ error: 'Unknown user' });

  req.user = user;
  next();
}