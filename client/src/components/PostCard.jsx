import VoteButtons from './VoteButtons.jsx';
import EvidenceLink from './EvidenceLink.jsx';
import AnswerForm from './AnswerForm.jsx';
import ReportButton from './ReportButton.jsx';

const STATUS_LABELS = {
  supported: 'Supported',
  disputed: 'Disputed',
  unverified: 'Unverified',
};

function Author({ name, reputation }) {
  return (
    <a href={`#/users/${encodeURIComponent(name)}`} className="author">
      {name}
      {reputation !== undefined && <span className="rep" title="Reputation"> ({reputation})</span>}
    </a>
  );
}

export default function PostCard({ post, onVote, onAnswer, user }) {
  const canReport = user && user.username !== post.author;

  return (
    <article className="post">
      <VoteButtons
        score={post.score}
        upvotes={post.upvotes}
        downvotes={post.downvotes}
        myVote={post.my_vote}
        onVote={(value) => onVote(post.id, value)}
      />

      <div className="post-main">
        <div className="post-head">
          <span className={`badge badge-${post.type}`}>{post.type}</span>
          {post.status && (
            <span className={`status-badge status-${post.status}`}>{STATUS_LABELS[post.status]}</span>
          )}
        </div>
        <p className="post-body">{post.body}</p>
        <p className="meta">
          by <Author name={post.author} reputation={post.author_reputation} />
          {canReport && (
            <>
              {' '}
              <ReportButton targetType="post" targetId={post.id} />
            </>
          )}
        </p>

        {post.type === 'claim' && (
          <>
            {post.evidence.length > 0 ? (
              <ul className="evidence-list">
                {post.evidence.map((e) => (
                  <EvidenceLink key={e.id} evidence={e} />
                ))}
              </ul>
            ) : (
              <p className="no-evidence">No evidence yet</p>
            )}
            <p className="ranking-note">
              Ranking score {post.rank_score} = votes {post.score}
              {post.evidence_bonus > 0 && ` + evidence ${post.evidence_bonus}`}
            </p>
          </>
        )}

        {post.answers.length > 0 && (
          <div className="answers">
            {post.answers.map((a) => (
              <div key={a.id} className="answer">
                <VoteButtons
                  score={a.score}
                  upvotes={a.upvotes}
                  downvotes={a.downvotes}
                  myVote={a.my_vote}
                  onVote={(value) => onVote(a.id, value)}
                />
                <div>
                  <span className="badge badge-answer">answer</span>
                  <p className="post-body">{a.body}</p>
                  <p className="meta">
                    by <Author name={a.author} reputation={a.author_reputation} />
                    {user && user.username !== a.author && (
                      <>
                        {' '}
                        <ReportButton targetType="post" targetId={a.id} />
                      </>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {post.type === 'question' &&
          (user ? (
            <AnswerForm onSubmit={(text) => onAnswer(post.id, text)} />
          ) : (
            <p className="meta">Log in to answer.</p>
          ))}
      </div>
    </article>
  );
}
