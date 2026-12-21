import { getProfile } from '../api/api.js';
import useLoad from '../hooks/useLoad.js';

const TYPE_LABEL = { claim: 'Claim', question: 'Question', answer: 'Answer' };

export default function ProfilePage({ username }) {
  const { data, error, loading } = useLoad(() => getProfile(username), [username]);

  if (loading && !data) return <p className="status">Loading…</p>;
  if (error) {
    return (
      <main className="page">
        <p className="status error">{error}</p>
        <p className="status">
          <a href="#/">Back to home</a>
        </p>
      </main>
    );
  }

  const joined = new Date(data.joined.replace(' ', 'T') + 'Z').toLocaleDateString();

  return (
    <main className="page">
      <header className="panel event-header">
        <h1>{data.username}</h1>
        <p className="meta">
          Member since {joined}
          {data.role !== 'user' && `, ${data.role}`}
        </p>
        <p className="reputation">
          <strong>{data.reputation}</strong> reputation
        </p>
        <p className="meta">
          Reputation grows with the net votes other people give your posts, and drops when a
          moderator hides something you posted.
        </p>
      </header>

      <dl className="stats">
        <div>
          <dt>Claims</dt>
          <dd>{data.stats.claims}</dd>
        </div>
        <div>
          <dt>Supported claims</dt>
          <dd>{data.stats.supportedClaims}</dd>
        </div>
        <div>
          <dt>Questions</dt>
          <dd>{data.stats.questions}</dd>
        </div>
        <div>
          <dt>Answers</dt>
          <dd>{data.stats.answers}</dd>
        </div>
        <div>
          <dt>Threads</dt>
          <dd>{data.stats.threads}</dd>
        </div>
        <div>
          <dt>Comments</dt>
          <dd>{data.stats.comments}</dd>
        </div>
      </dl>

      <h2 className="section-title">Recent posts</h2>
      {data.recent.length === 0 && <p className="panel hint">Nothing posted yet.</p>}
      {data.recent.map((p) => (
        <a key={p.id} className="panel card-link" href={`#/events/${p.event_id}`}>
          <p className="post-body">{p.body}</p>
          <p className="meta">
            {TYPE_LABEL[p.type]} on {p.event_title}, score {p.score}
          </p>
        </a>
      ))}
    </main>
  );
}
