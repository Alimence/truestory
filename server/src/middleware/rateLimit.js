// A tiny in-memory rate limiter (no extra package needed).
// Good enough for one server; a real deployment with several servers would
// use a shared store such as Redis.
export function rateLimit({ windowMs, max }) {
  const hits = new Map(); // ip -> { count, resetAt }

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || 'unknown';

    // Forget entries whose window has passed
    for (const [k, v] of hits) {
      if (v.resetAt <= now) hits.delete(k);
    }

    const entry = hits.get(key) ?? { count: 0, resetAt: now + windowMs };
    entry.count += 1;
    hits.set(key, entry);

    if (entry.count > max) {
      const seconds = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(seconds));
      return res.status(429).json({ error: 'Too many attempts. Please wait and try again.' });
    }
    next();
  };
}
