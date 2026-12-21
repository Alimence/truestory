import db from './database.js';

const posts = db.prepare(`
  SELECT
    p.id,
    p.type,
    u.username AS author,
    COALESCE((SELECT SUM(value) FROM votes WHERE post_id = p.id), 0) AS score,
    (SELECT COUNT(*) FROM evidence WHERE post_id = p.id) AS evidence_count,
    p.hidden,
    substr(p.body, 1, 50) AS body
  FROM posts p
  JOIN users u ON u.id = p.user_id
  WHERE p.event_id = 1
  ORDER BY score DESC
`).all();

console.table(posts);
