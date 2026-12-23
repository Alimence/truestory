import { useState } from 'react';
import { getEvent, getEventPosts, votePost, createPost, createAnswer } from '../api/api.js';
import useLoad from '../hooks/useLoad.js';
import PostCard from '../components/PostCard.jsx';
import PostForm from '../components/PostForm.jsx';

export default function EventPage({ eventId, user }) {
  const [sort, setSort] = useState('top');
  const [actionError, setActionError] = useState('');

  const { data, error, loading, reload } = useLoad(
    async () => {
      const [event, posts] = await Promise.all([getEvent(eventId), getEventPosts(eventId, sort)]);
      return { event, posts };
    },
    [eventId, sort, user?.id]
  );

  async function handleVote(postId, value) {
    if (!user) {
      setActionError('Please log in to vote.');
      return;
    }
    try {
      await votePost(postId, value);
      setActionError('');
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleCreate(post) {
    // Errors are shown by the form itself
    await createPost(eventId, post);
    reload();
  }

  async function handleAnswer(questionId, text) {
    // Errors are shown by the answer form itself
    await createAnswer(questionId, text);
    reload();
  }

  if (loading && !data) return <p className="status">Loading…</p>;
  if (error) {
    return (
      <main className="page">
        <p className="status error">Could not load the event: {error}</p>
        <p className="status">
          <a href="#/">Back to all events</a>
        </p>
      </main>
    );
  }

  const { event, posts } = data;

  return (
    <main className="page">
      <p className="crumbs">
        <a href="#/">All events</a>
      </p>

      <header className="panel event-header">
        <span className="card-kicker">✦ Community fact-check · Christmas Edition</span>
        <h1>{event.title}</h1>
        <p>{event.description}</p>
        <div className="event-quick-stats" aria-label="Event activity">
          <span><strong>{posts.length}</strong> {posts.length === 1 ? 'contribution' : 'contributions'}</span>
          <span><strong>{posts.filter((post) => post.type === 'claim').length}</strong> claims</span>
          <span><strong>{posts.filter((post) => post.type === 'question').length}</strong> questions</span>
        </div>
        <p className="meta">
          Opened by <a href={`#/users/${encodeURIComponent(event.created_by)}`}>{event.created_by}</a>
        </p>
      </header>

      <div className="toolbar">
        <div className="sort-bar" role="group" aria-label="Sort posts">
          <button
            type="button"
            className={sort === 'top' ? 'active' : ''}
            aria-pressed={sort === 'top'}
            onClick={() => setSort('top')}
          >
            Best supported
          </button>
          <button
            type="button"
            className={sort === 'new' ? 'active' : ''}
            aria-pressed={sort === 'new'}
            onClick={() => setSort('new')}
          >
            Newest
          </button>
        </div>
      </div>

      {user ? (
        <PostForm onSubmit={handleCreate} />
      ) : (
        <p className="panel hint">
          <a href="#/login">Log in</a> or <a href="#/register">register</a> to post and vote.
        </p>
      )}

      {actionError && <p className="status error">{actionError}</p>}

      {posts.length === 0 && (
        <p className="panel hint">No posts yet. Be the first to add a claim or a question.</p>
      )}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} user={user} onVote={handleVote} onAnswer={handleAnswer} />
      ))}
    </main>
  );
}
