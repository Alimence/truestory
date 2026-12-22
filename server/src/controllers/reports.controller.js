import db from '../db/database.js';
import { parseId, cleanText } from '../lib/validate.js';
import { REPORT_REASONS, isTargetType, findTarget } from '../lib/targets.js';

// POST /reports  { targetType, targetId, reason, details? }
export function createReport(req, res) {
  const { targetType, reason } = req.body ?? {};
  const targetId = parseId(req.body?.targetId);

  if (!isTargetType(targetType) || !targetId) {
    return res.status(400).json({ error: 'targetType must be post, thread or comment, with a valid targetId' });
  }
  if (!REPORT_REASONS.includes(reason)) {
    return res.status(400).json({ error: `reason must be one of: ${REPORT_REASONS.join(', ')}` });
  }

  let details = null;
  if (req.body?.details) {
    details = cleanText(req.body.details, 1, 500);
    if (!details) return res.status(400).json({ error: 'Details must be at most 500 characters' });
  }

  const target = findTarget(db, targetType, targetId);
  if (!target || target.hidden) return res.status(404).json({ error: 'Nothing to report' });

  if (target.user_id === req.user.id) {
    return res.status(400).json({ error: 'You cannot report your own content' });
  }

  const already = db
    .prepare('SELECT 1 FROM reports WHERE reporter_id = ? AND target_type = ? AND target_id = ?')
    .get(req.user.id, targetType, targetId);
  if (already) return res.status(409).json({ error: 'You already reported this' });

  const info = db
    .prepare(
      `INSERT INTO reports (reporter_id, target_type, target_id, reason, details)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(req.user.id, targetType, targetId, reason, details);

  res.status(201).json({ id: Number(info.lastInsertRowid) });
}
