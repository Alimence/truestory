import { useEffect, useState } from 'react';
import { getEvent, getEventPosts } from '../api/api.js';
import PostCard from '../components/PostCard.jsx';

export default function EventPage({ eventId }) {
  const [event, setEvent] = useState(null);
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('top');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
  }, [eventId, sort]);

  if (loading && !event) return <p className="status">Loading…</p>;
  if (error) return <p className="status error">Could not load the event: {error}</p>;

  return (
    <main className="page">
      <header className="event-header">
        <h1>{event.title}</h1>
        <p>{event.description}</p>
        <p className="meta">Opened by {event.created_by}</p>
      </header>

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

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </main>
  );
}