import { useState } from 'react';
import { getModerationQueue, getHiddenItems, resolveReport } from '../api/api.js';
import useLoad from '../hooks/useLoad.js';

const REASON_LABEL = {
  false_information: 'False information',
  harmful: 'Harmful',
  spam: 'Spam',
  other: 'Other',
};
const KIND_LABEL = { claim: 'claim', question: 'question', answer: 'answer', thread: 'thread', comment: 'comment' };

function whereLink(item) {
  const t = item.target;
  if (!t) return null;
  if (item.targetType === 'post') return `#/events/${t.context_id}`;
  if (item.targetType === 'thread') return `#/communities/${t.context_id}`;
  return `#/threads/${t.context_id}`;
}

function ItemText({ item }) {
  const t = item.target;
  if (!t) return <p className="meta">This item no longer exists.</p>;
  return (
    <>
      <p className="post-body">{t.text}</p>
      <p className="meta">
        {KIND_LABEL[t.kind]} by <a href={`#/users/${encodeURIComponent(t.author)}`}>{t.author}</a> in{' '}
        <a href={whereLink(item)}>{t.context_title}</a>
      </p>
    </>
  );
}

export default function ModerationPage({ user }) {
  // Only moderators may call these endpoints, so other visitors never send the requests
  const isModerator = Boolean(user) && (user.role === 'moderator' || user.role === 'admin');
  const queue = useLoad(() => (isModerator ? getModerationQueue() : Promise.resolve([])), [isModerator]);
  const hidden = useLoad(() => (isModerator ? getHiddenItems() : Promise.resolve([])), [isModerator]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <main className="page">
        <p className="panel hint">
          <a href="#/login">Log in</a> with a moderator account to see this page.
        </p>
      </main>
    );
  }
  if (!isModerator) {
    return (
      <main className="page">
        <p className="panel hint">This page is for moderators only.</p>
      </main>
    );
  }

  async function act(item, action) {
    setBusy(true);
    setError('');
    try {
      await resolveReport(item.targetType, item.targetId, action);
      queue.reload();
      hidden.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <h1 className="section-title">Moderation</h1>
      {error && <p className="status error">{error}</p>}

      <h2 className="section-title">Reported items</h2>
      {queue.loading && !queue.data && <p className="status">Loading…</p>}
      {queue.error && <p className="status error">{queue.error}</p>}
      {queue.data && queue.data.length === 0 && <p className="panel hint">No open reports. Nice and quiet.</p>}
      {queue.data?.map((item) => (
        <div key={`${item.targetType}-${item.targetId}`} className="panel">
          <ItemText item={item} />
          <p className="meta">
            {item.reportCount} {item.reportCount === 1 ? 'report' : 'reports'}
          </p>
          <ul className="report-list">
            {item.reports.map((r) => (
              <li key={r.id}>
                {REASON_LABEL[r.reason]} by {r.reporter}
                {r.details && `: ${r.details}`}
              </li>
            ))}
          </ul>
          <div className="actions">
            <button type="button" className="danger" disabled={busy} onClick={() => act(item, 'hide')}>
              Hide it
            </button>
            <button type="button" disabled={busy} onClick={() => act(item, 'dismiss')}>
              Dismiss reports
            </button>
          </div>
        </div>
      ))}

      <h2 className="section-title">Hidden items</h2>
      {hidden.data && hidden.data.length === 0 && <p className="panel hint">Nothing is hidden.</p>}
      {hidden.data?.map((item) => (
        <div key={`${item.targetType}-${item.targetId}`} className="panel">
          <ItemText item={item} />
          <div className="actions">
            <button type="button" disabled={busy} onClick={() => act(item, 'restore')}>
              Restore
            </button>
          </div>
        </div>
      ))}
    </main>
  );
}
