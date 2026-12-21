import { useState } from 'react';
import { listEvents, createEvent, listCommunities, createCommunity } from '../api/api.js';
import useLoad from '../hooks/useLoad.js';
import { navigate } from '../hooks/useHashRoute.js';

function NewEventForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { id } = await createEvent(title, description);
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <h2>Open a new event</h2>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What happened? (for example: Flooding on Main Street)"
        aria-label="Event title"
        maxLength={120}
        required
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe the event and the question people should answer."
        aria-label="Event description"
        rows={3}
        maxLength={1000}
        required
      />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Opening…' : 'Open event'}
      </button>
    </form>
  );
}

function NewCommunityForm({ onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createCommunity(name, description);
      setName('');
      setDescription('');
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <h2>Start a community</h2>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Community name"
        aria-label="Community name"
        maxLength={40}
        required
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What is this community about?"
        aria-label="Community description"
        maxLength={300}
        required
      />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={submitting}>
        {submitting ? 'Creating…' : 'Create community'}
      </button>
    </form>
  );
}

export default function HomePage({ user }) {
  const events = useLoad(listEvents, []);
  const communities = useLoad(listCommunities, []);

  return (
    <main className="page">
      <section className="intro">
        <h1>The facts, ranked by evidence.</h1>
        <p>
          Pick an event, add what you know with a source, and vote. Claims backed by evidence rise
          above rumors.
        </p>
      </section>

      <h2 className="section-title">Events</h2>
      {events.error && <p className="status error">{events.error}</p>}
      {events.loading && !events.data && <p className="status">Loading…</p>}
      {events.data && events.data.length === 0 && (
        <p className="panel hint">No events yet. Open the first one below.</p>
      )}
      {events.data?.map((e) => (
        <a key={e.id} className="panel card-link" href={`#/events/${e.id}`}>
          <h3>{e.title}</h3>
          <p>{e.description}</p>
          <p className="meta">
            {e.claim_count} {e.claim_count === 1 ? 'claim' : 'claims'}, {e.question_count}{' '}
            {e.question_count === 1 ? 'question' : 'questions'}. Opened by {e.created_by}
          </p>
        </a>
      ))}
      {user ? (
        <NewEventForm />
      ) : (
        <p className="panel hint">
          <a href="#/login">Log in</a> or <a href="#/register">register</a> to open an event.
        </p>
      )}

      <h2 className="section-title">Communities</h2>
      {communities.error && <p className="status error">{communities.error}</p>}
      {communities.data?.map((c) => (
        <a key={c.id} className="panel card-link" href={`#/communities/${c.id}`}>
          <h3>{c.name}</h3>
          <p>{c.description}</p>
          <p className="meta">
            {c.thread_count} {c.thread_count === 1 ? 'thread' : 'threads'}
          </p>
        </a>
      ))}
      {user && <NewCommunityForm onCreated={communities.reload} />}
    </main>
  );
}
