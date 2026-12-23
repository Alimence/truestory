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
      <p className="hint">Give the community a clear place to gather information.</p>
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
        placeholder="What happened? (for example: Flooding on Main Street)"
        aria-label="Event title" maxLength={120} required />
      <textarea value={description} onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe the event and the question people should answer."
        aria-label="Event description" rows={3} maxLength={1000} required />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={submitting}>{submitting ? 'Opening…' : 'Open event'}</button>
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
      <input type="text" value={name} onChange={(e) => setName(e.target.value)}
        placeholder="Community name" aria-label="Community name" maxLength={40} required />
      <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
        placeholder="What is this community about?" aria-label="Community description"
        maxLength={300} required />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={submitting}>{submitting ? 'Creating…' : 'Create community'}</button>
    </form>
  );
}

export default function HomePage({ user }) {
  const events = useLoad(listEvents, []);
  const communities = useLoad(listCommunities, []);

  return (
    <main className="page">
      <section className="intro">
        <span className="eyebrow">✦ Christmas Edition 2026 · Discover · Discuss · Verify</span>
        <h1>Truth deserves to shine, especially in a season of giving.</h1>
        <p>
          This festive season, explore what is happening, share what you know, add credible sources and help
          communities separate facts from rumours. Every voice matters. Evidence matters more.
        </p>
        <div className="intro-actions">
          <a className="primary" href="#/">Explore events&nbsp; →</a>
          {!user && <a className="secondary" href="#/register">Join the community</a>}
          {user && <a className="secondary" href="#/">Find your community</a>}
        </div>
      </section>

      <div className="home-grid">
        <section className="home-main" id="events">
          <h2 className="section-title">Explore events</h2>
          {events.error && <p className="status error">{events.error}</p>}
          {events.loading && !events.data && <p className="status">Loading events…</p>}
          {events.data && events.data.length === 0 && (
            <p className="empty-state">No events yet. Open the first one and start the conversation.</p>
          )}
          {events.data?.map((e) => (
            <a key={e.id} className="panel card-link" href={`#/events/${e.id}`}>
              <span className="card-kicker">Community fact-check</span>
              <h3>{e.title}</h3>
              <p className="clamp">{e.description}</p>
              <p className="meta">
                {e.claim_count} {e.claim_count === 1 ? 'claim' : 'claims'} · {e.question_count}{' '}
                {e.question_count === 1 ? 'question' : 'questions'} · Opened by {e.created_by}
              </p>
            </a>
          ))}
          {user ? <NewEventForm /> : (
            <p className="panel hint">
              <a href="#/login">Log in</a> or <a href="#/register">create an account</a> to open an event.
            </p>
          )}
        </section>

        <aside className="home-side" id="communities">
          <h2 className="section-title">Communities</h2>
          {communities.error && <p className="status error">{communities.error}</p>}
          {communities.loading && !communities.data && <p className="status">Loading communities…</p>}
          {communities.data?.length === 0 && (
            <p className="empty-state">No communities yet. Start one around a topic you care about.</p>
          )}
          {communities.data?.map((c) => (
            <a key={c.id} className="panel card-link" href={`#/communities/${c.id}`}>
              <span className="card-kicker">Community</span>
              <h3>{c.name}</h3>
              <p className="clamp">{c.description}</p>
              <p className="meta">{c.thread_count} {c.thread_count === 1 ? 'thread' : 'threads'}</p>
            </a>
          ))}
          {user && <NewCommunityForm onCreated={communities.reload} />}
          <div className="panel">
            <span className="card-kicker">Our principle</span>
            <h3>Evidence first.</h3>
            <p className="hint">Claims with credible sources receive a ranking boost. Community votes help challenge or support what is shared.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
