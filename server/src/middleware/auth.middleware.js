import jwt from 'jsonwebtoken';
import db from '../db/database.js';

// Runs on every request. If a valid token is present, sets req.user.
// Otherwise req.user is null (visitors can still read).
export function optionalAuth(req, res, next) {
  req.user = null;

  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
      const user = db
        .prepare('SELECT id, username, reputation, role FROM users WHERE id = ?')
        .get(payload.sub);
      if (user) req.user = user;
    } catch {
      // Invalid or expired token: treat as not logged in
    }
  }
  next();
}

// Put this in front of routes that need a logged-in user
export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in' });
  next();
}

// Put this in front of routes that only moderators and admins may use
export function requireModerator(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in' });
  if (req.user.role !== 'moderator' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Moderators only' });
  }
  next();
}
