import { useState } from 'react';
import { getCommunity, createThread } from '../api/api.js';
import useLoad from '../hooks/useLoad.js';
import { navigate } from '../hooks/useHashRoute.js';

function NewThreadForm({ communityId }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { id } = await createThread(communityId, title, body);
      navigate(`/threads/${id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <h2>Start a thread</h2>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Thread title"
        aria-label="Thread title"
        maxLength={150}
        required
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="What do you want to discuss?"
        aria-label="Thread text"
        rows={3}
        maxLength={2000}
        required
      />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Posting…' : 'Post thread'}
      </button>
    </form>
  );
}

export default function CommunityPage({ communityId, user }) {
  const { data, error, loading } = useLoad(() => getCommunity(communityId), [communityId]);

  if (loading && !data) return <p className="status">Loading…</p>;
  if (error) {
    return (
      <main className="page">
        <p className="status error">Could not load the community: {error}</p>
        <p className="status">
          <a href="#/">Back to home</a>
        </p>
      </main>
    );
  }

  return (
    <main className="page">
      <p className="crumbs">
        <a href="#/">Home</a>
      </p>
      <header className="panel event-header">
        <h1>{data.name}</h1>
        <p>{data.description}</p>
        <p className="meta">Started by {data.created_by}</p>
      </header>

      {user ? (
        <NewThreadForm communityId={communityId} />
      ) : (
        <p className="panel hint">
          <a href="#/login">Log in</a> or <a href="#/register">register</a> to start a thread.
        </p>
      )}

      {data.threads.length === 0 && <p className="panel hint">No threads yet. Start the first one.</p>}
      {data.threads.map((t) => (
        <a key={t.id} className="panel card-link" href={`#/threads/${t.id}`}>
          <h3>{t.title}</h3>
          <p className="clamp">{t.body}</p>
          <p className="meta">
            by {t.author}, {t.comment_count} {t.comment_count === 1 ? 'comment' : 'comments'}
          </p>
        </a>
      ))}
    </main>
  );
}
