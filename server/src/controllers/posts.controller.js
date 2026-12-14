import db from '../db/database.js';

const TYPES = ['claim', 'question'];

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// Returns the trimmed text if it is valid, otherwise null
function cleanText(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length >= 5 && text.length <= 1000 ? text : null;
}

export function createPost(req, res) {
  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(400).json({ error: 'Invalid event id' });
  }

  const event = db.prepare('SELECT id FROM events WHERE id = ?').get(eventId);
  if (!event) return res.status(404).json({ error: 'Event not found' });

  const { type, body, evidenceUrl, evidenceDescription } = req.body ?? {};

  if (!TYPES.includes(type)) {
    return res.status(400).json({ error: 'type must be claim or question' });
  }

  const text = cleanText(body);
  if (!text) {
    return res.status(400).json({ error: 'Text must be between 5 and 1000 characters' });
  }

  // Optional evidence link (claims only)
  let url = null;
  let description = null;
  if (evidenceUrl) {
    if (type !== 'claim') {
      return res.status(400).json({ error: 'Only claims can have evidence' });
    }
    if (typeof evidenceUrl !== 'string' || !isHttpUrl(evidenceUrl.trim())) {
      return res.status(400).json({ error: 'Evidence must be a web link starting with http:// or https://' });
    }
    url = evidenceUrl.trim();
    description =
      typeof evidenceDescription === 'string' && evidenceDescription.trim()
        ? evidenceDescription.trim().slice(0, 200)
        : null;
  }

  // Save the post and its evidence together: either both are saved or neither
  const save = db.transaction(() => {
    const info = db
      .prepare('INSERT INTO posts (event_id, user_id, type, body) VALUES (?, ?, ?, ?)')
      .run(eventId, req.user.id, type, text);
    const postId = Number(info.lastInsertRowid);

    if (url) {
      db.prepare('INSERT INTO evidence (post_id, url, description) VALUES (?, ?, ?)')
        .run(postId, url, description);
    }
    return postId;
  });

  const id = save();
  res.status(201).json({ id });
}

export function createAnswer(req, res) {
  const questionId = Number(req.params.id);
  if (!Number.isInteger(questionId) || questionId <= 0) {
    return res.status(400).json({ error: 'Invalid post id' });
  }

  const question = db
    .prepare('SELECT id, event_id, type FROM posts WHERE id = ?')
    .get(questionId);
  if (!question) return res.status(404).json({ error: 'Question not found' });

  if (question.type !== 'question') {
    return res.status(400).json({ error: 'Answers can only be added to questions' });
  }

  const text = cleanText(req.body?.body);
  if (!text) {
    return res.status(400).json({ error: 'Text must be between 5 and 1000 characters' });
  }

  // The answer belongs to the same event as the question and points to it
  const info = db
    .prepare(
      `INSERT INTO posts (event_id, user_id, type, parent_id, body)
       VALUES (?, ?, 'answer', ?, ?)`
    )
    .run(question.event_id, req.user.id, question.id, text);

  res.status(201).json({ id: Number(info.lastInsertRowid) });
}