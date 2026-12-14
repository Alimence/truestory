import { useEffect, useState } from 'react';
import { getEvent, getEventPosts, votePost, createPost } from '../api/api.js';
import PostCard from '../components/PostCard.jsx';
import PostForm from '../components/PostForm.jsx';

export default function EventPage({ eventId, user, onLoginClick }) {
  const [event, setEvent] = useState(null);
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('top');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [voteError, setVoteError] = useState('');

  const userId = user?.id ?? null;

  // Reload when the event, the sort mode or the logged-in user changes
  useEffect(() => {
    let ignore = false;
    setLoading(true);

    Promise.all([getEvent(eventId), getEventPosts(eventId, sort)])
      .then(([eventData, postsData]) => {
        if (ignore) return;
        setEvent(eventData);
        setPosts(postsData);
        setError('');
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [eventId, sort, userId]);

  async function handleVote(postId, value) {
    if (!user) {
      setVoteError('Please log in to vote.');
      return;
    }
    try {
      await votePost(postId, value);
      setVoteError('');
      setPosts(await getEventPosts(eventId, sort));
    } catch (err) {
      setVoteError(err.message);
    }
  }

  async function handleCreate(data) {
    // Errors are shown by the form itself
    await createPost(eventId, data);
    setPosts(await getEventPosts(eventId, sort));
  }

  if (loading && !event) return <p className="status">Loading…</p>;
  if (error) return <p className="status error">Could not load the event: {error}</p>;

  return (
    <main className="page">
      <header className="event-header">
        <h1>{event.title}</h1>
        <p>{event.description}</p>
        <p className="meta">Opened by {event.created_by}</p>
      </header>

      <div className="toolbar">
        <div className="sort-bar">
          <button
            type="button"
            className={sort === 'top' ? 'active' : ''}
            onClick={() => setSort('top')}
          >
            Best supported
          </button>
          <button
            type="button"
            className={sort === 'new' ? 'active' : ''}
            onClick={() => setSort('new')}
          >
            Newest
          </button>
        </div>
      </div>

      {user ? (
        <PostForm onSubmit={handleCreate} />
      ) : (
        <p className="login-hint">
          <button type="button" className="link-button" onClick={onLoginClick}>
            Log in
          </button>{' '}
          or register to post and vote.
        </p>
      )}

      {voteError && <p className="status error">{voteError}</p>}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} onVote={handleVote} />
      ))}
    </main>
  );
}