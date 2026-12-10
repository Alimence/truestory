import { useEffect, useState } from 'react';
import {
  getEvent,
  getEventPosts,
  votePost,
  createPost,
  setDemoUser,
} from '../api/api.js';
import PostCard from '../components/PostCard.jsx';
import PostForm from '../Components/PostForm.jsx';

const DEMO_USERS = [
  { id: 1, name: 'amina' },
  { id: 2, name: 'brian' },
  { id: 3, name: 'chloe' },
];

export default function EventPage({ eventId }) {
  const [event, setEvent] = useState(null);
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('top');
  const [userId, setUserId] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [voteError, setVoteError] = useState('');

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

    // If the page changes before the request finishes, ignore the old result
    return () => {
      ignore = true;
    };
  }, [eventId, sort, userId]);

  function changeUser(e) {
    const id = Number(e.target.value);
    setDemoUser(id); // tell the API layer first
    setUserId(id);   // then reload the page data
  }

  async function handleVote(postId, value) {
    try {
      await votePost(postId, value);
      setVoteError('');
      // Reload so the post moves to its new rank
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

        <label className="user-switch">
          Acting as (demo):{' '}
          <select value={userId} onChange={changeUser}>
            {DEMO_USERS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <PostForm onSubmit={handleCreate} />

      {voteError && <p className="status error">{voteError}</p>}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} onVote={handleVote} />
      ))}
    </main>
  );
}