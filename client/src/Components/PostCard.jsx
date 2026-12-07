import VoteButtons from './VoteButtons.jsx';
import EvidenceLink from './EvidenceLink.jsx';

export default function PostCard({ post, onVote }) {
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
        <span className={`badge badge-${post.type}`}>{post.type}</span>
        <p className="post-body">{post.body}</p>
        <p className="meta">by {post.author}</p>

        {post.type === 'claim' && (
          post.evidence.length > 0 ? (
            <ul className="evidence-list">
              {post.evidence.map((e) => (
                <EvidenceLink key={e.id} evidence={e} />
              ))}
            </ul>
          ) : (
            <p className="no-evidence">No evidence yet</p>
          )
        )}

        {post.answers.length > 0 && (
          <div className="answers">
            {post.answers.map((a) => (
              <div key={a.id} className="answer">
                <span className="badge badge-answer">answer</span>
                <p className="post-body">{a.body}</p>
                <p className="meta">by {a.author} · score {a.score}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}