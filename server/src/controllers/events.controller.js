import db from '../db/database.js';

// Allowed sort options. We pick the SQL from this list instead of
// pasting user input into the query, which would be unsafe.
const SORTS = {
  top: 'score DESC, p.id ASC',
  new: 'p.created_at DESC, p.id DESC',
};

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function getEvent(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid event id' });

  const event = db
    .prepare(
      `SELECT e.id, e.title, e.description, e.created_at,
              u.username AS created_by
       FROM events e
       JOIN users u ON u.id = e.created_by
       WHERE e.id = ?`
    )
    .get(id);

  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json(event);
}

export function getEventPosts(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid event id' });

  const exists = db.prepare('SELECT 1 FROM events WHERE id = ?').get(id);
  if (!exists) return res.status(404).json({ error: 'Event not found' });

  const orderBy = SORTS[req.query.sort] || SORTS.top;

  // All posts of the event, with score, vote counts and the current user's vote
  const posts = db
    .prepare(
      `SELECT
         p.id, p.type, p.parent_id, p.body, p.created_at,
         u.username AS author,
         COALESCE((SELECT SUM(value) FROM votes WHERE post_id = p.id), 0) AS score,
         (SELECT COUNT(*) FROM votes WHERE post_id = p.id AND value = 1)  AS upvotes,
         (SELECT COUNT(*) FROM votes WHERE post_id = p.id AND value = -1) AS downvotes,
         (SELECT value FROM votes WHERE post_id = p.id AND user_id = ?)   AS my_vote
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.event_id = ?
       ORDER BY ${orderBy}`
    )
    .all(req.user?.id ?? null, id);

  // All evidence attached to posts of this event
  const evidence = db
    .prepare(
      `SELECT id, post_id, url, description
       FROM evidence
       WHERE post_id IN (SELECT id FROM posts WHERE event_id = ?)`
    )
    .all(id);

  // Build the response: top-level posts, each with its evidence and answers
  const result = posts
    .filter((p) => p.parent_id === null)
    .map((p) => ({
      ...p,
      evidence: evidence.filter((e) => e.post_id === p.id),
      answers: posts.filter((a) => a.parent_id === p.id),
    }));

  res.json(result);
}