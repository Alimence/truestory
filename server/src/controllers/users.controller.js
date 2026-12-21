import db from '../db/database.js';
import { computeReputation } from '../lib/reputation.js';

// GET /users/:username
export function getProfile(req, res) {
  const user = db
    .prepare('SELECT id, username, role, created_at FROM users WHERE username = ? COLLATE NOCASE')
    .get(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const count = (type) =>
    db
      .prepare('SELECT COUNT(*) AS n FROM posts WHERE user_id = ? AND type = ? AND hidden = 0')
      .get(user.id, type).n;

  const supported = db
    .prepare(
      `SELECT COUNT(*) AS n FROM posts p
       WHERE p.user_id = ? AND p.type = 'claim' AND p.hidden = 0
         AND (SELECT COUNT(*) FROM evidence WHERE post_id = p.id) >= 1
         AND COALESCE((SELECT SUM(value) FROM votes WHERE post_id = p.id), 0) >= 2`
    )
    .get(user.id).n;

  const recent = db
    .prepare(
      `SELECT p.id, p.type, p.body, p.created_at, p.event_id, e.title AS event_title,
              COALESCE((SELECT SUM(value) FROM votes WHERE post_id = p.id), 0) AS score
       FROM posts p
       JOIN events e ON e.id = p.event_id
       WHERE p.user_id = ? AND p.hidden = 0
       ORDER BY p.created_at DESC, p.id DESC
       LIMIT 10`
    )
    .all(user.id);

  res.json({
    username: user.username,
    role: user.role,
    joined: user.created_at,
    reputation: computeReputation(db, user.id),
    stats: {
      claims: count('claim'),
      supportedClaims: supported,
      questions: count('question'),
      answers: count('answer'),
      threads: db
        .prepare('SELECT COUNT(*) AS n FROM threads WHERE user_id = ? AND hidden = 0')
        .get(user.id).n,
      comments: db
        .prepare('SELECT COUNT(*) AS n FROM comments WHERE user_id = ? AND hidden = 0')
        .get(user.id).n,
    },
    recent,
  });
}
