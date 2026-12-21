import db from '../db/database.js';
import { parseId, cleanText } from '../lib/validate.js';

// Ranking rules. Documented in docs/05-ranking-rules.md
const EVIDENCE_POINTS = 3;       // points per evidence link
const MAX_EVIDENCE_COUNTED = 2;  // links beyond this add nothing

// Allowed sort options. We pick the SQL from this list instead of
// pasting user input into the query, which would be unsafe.
const SORTS = {
  top: 'rank_score DESC, p.id ASC',
  new: 'p.created_at DESC, p.id DESC',
};

// The status label shown on claims
function claimStatus(post) {
  if (post.type !== 'claim') return null;
  if (post.score <= -2) return 'disputed';
  if (post.evidence_count >= 1 && post.score >= 2) return 'supported';
  return 'unverified';
}

export function listEvents(req, res) {
  const events = db
    .prepare(
      `SELECT e.id, e.title, e.description, e.created_at,
              u.username AS created_by,
              (SELECT COUNT(*) FROM posts p
                 WHERE p.event_id = e.id AND p.hidden = 0 AND p.type = 'claim')    AS claim_count,
              (SELECT COUNT(*) FROM posts p
                 WHERE p.event_id = e.id AND p.hidden = 0 AND p.type = 'question') AS question_count
       FROM events e
       JOIN users u ON u.id = e.created_by
       ORDER BY e.created_at DESC, e.id DESC`
    )
    .all();
  res.json(events);
}

export function createEvent(req, res) {
  const title = cleanText(req.body?.title, 5, 120);
  const description = cleanText(req.body?.description, 10, 1000);

  if (!title) return res.status(400).json({ error: 'Title must be between 5 and 120 characters' });
  if (!description) {
    return res.status(400).json({ error: 'Description must be between 10 and 1000 characters' });
  }

  const info = db
    .prepare('INSERT INTO events (title, description, created_by) VALUES (?, ?, ?)')
    .run(title, description, req.user.id);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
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

  // All visible posts of the event, with votes, evidence count, ranking score
  // and the current user's own vote
  const rows = db
    .prepare(
      `SELECT
         p.id, p.type, p.parent_id, p.body, p.created_at,
         u.username AS author,
         u.reputation AS author_reputation,
         COALESCE((SELECT SUM(value) FROM votes WHERE post_id = p.id), 0) AS score,
         (SELECT COUNT(*) FROM votes WHERE post_id = p.id AND value = 1)  AS upvotes,
         (SELECT COUNT(*) FROM votes WHERE post_id = p.id AND value = -1) AS downvotes,
         (SELECT value FROM votes WHERE post_id = p.id AND user_id = ?)   AS my_vote,
         (SELECT COUNT(*) FROM evidence WHERE post_id = p.id)             AS evidence_count,
         COALESCE((SELECT SUM(value) FROM votes WHERE post_id = p.id), 0)
           + CASE WHEN p.type = 'claim'
               THEN MIN((SELECT COUNT(*) FROM evidence WHERE post_id = p.id), ${MAX_EVIDENCE_COUNTED})
                    * ${EVIDENCE_POINTS}
               ELSE 0 END                                                  AS rank_score
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.event_id = ? AND p.hidden = 0
       ORDER BY ${orderBy}`
    )
    .all(req.user?.id ?? null, id);

  // Add the evidence bonus and the status label
  const posts = rows.map((p) => ({
    ...p,
    evidence_bonus: p.rank_score - p.score,
    status: claimStatus(p),
  }));

  // All evidence attached to posts of this event
  const evidence = db
    .prepare(
      `SELECT id, post_id, url, description
       FROM evidence
       WHERE post_id IN (SELECT id FROM posts WHERE event_id = ?)`
    )
    .all(id);

  // Build the response: top-level posts, each with its evidence and answers.
  // Answers of a hidden question have no visible parent, so they disappear too.
  const result = posts
    .filter((p) => p.parent_id === null)
    .map((p) => ({
      ...p,
      evidence: evidence.filter((e) => e.post_id === p.id),
      answers: posts.filter((a) => a.parent_id === p.id),
    }));

  res.json(result);
}
