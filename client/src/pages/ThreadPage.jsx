import { useState } from 'react';
import { getThread, createComment } from '../api/api.js';
import useLoad from '../hooks/useLoad.js';
import ReportButton from '../components/ReportButton.jsx';

export default function ThreadPage({ threadId, user }) {
  const { data, error, loading, reload } = useLoad(() => getThread(threadId), [threadId, user?.id]);
  const [text, setText] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      await createComment(threadId, text);
      setText('');
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !data) return <p className="status">Loading…</p>;
  if (error) {
    return (
      <main className="page">
        <p className="status error">Could not load the thread: {error}</p>
        <p className="status">
          <a href="#/">Back to home</a>
        </p>
      </main>
    );
  }

  return (
    <main className="page">
      <p className="crumbs">
        <a href="#/">Home</a> / <a href={`#/communities/${data.community_id}`}>{data.community_name}</a>
      </p>

      <article className="panel event-header">
        <h1>{data.title}</h1>
        <p className="pre">{data.body}</p>
        <p className="meta">
          by <a href={`#/users/${encodeURIComponent(data.author)}`}>{data.author}</a>
          {user && user.username !== data.author && (
            <>
              {' '}
              <ReportButton targetType="thread" targetId={data.id} />
            </>
          )}
        </p>
      </article>

      <h2 className="section-title">
        {data.comments.length} {data.comments.length === 1 ? 'comment' : 'comments'}
      </h2>

      {data.comments.map((c) => (
        <div key={c.id} className="panel comment">
          <p className="pre">{c.body}</p>
          <p className="meta">
            by <a href={`#/users/${encodeURIComponent(c.author)}`}>{c.author}</a>
            {user && user.username !== c.author && (
              <>
                {' '}
                <ReportButton targetType="comment" targetId={c.id} />
              </>
            )}
          </p>
        </div>
      ))}

      {user ? (
        <form className="panel form" onSubmit={handleSubmit}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment…"
            aria-label="Your comment"
            rows={3}
            maxLength={1000}
            required
          />
          {formError && <p className="error">{formError}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Posting…' : 'Comment'}
          </button>
        </form>
      ) : (
        <p className="panel hint">
          <a href="#/login">Log in</a> or <a href="#/register">register</a> to comment.
        </p>
      )}
    </main>
  );
}
