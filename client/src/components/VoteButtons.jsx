export default function VoteButtons({ score, upvotes, downvotes, myVote, onVote }) {
  // Clicking the arrow you already chose removes your vote
  const clickUp = () => onVote(myVote === 1 ? 0 : 1);
  const clickDown = () => onVote(myVote === -1 ? 0 : -1);

  return (
    <div className="votes">
      <button
        type="button"
        aria-label="Upvote"
        aria-pressed={myVote === 1}
        className={myVote === 1 ? 'active-up' : ''}
        onClick={clickUp}
      >
        ▲
      </button>
      <span className="score" title={`${upvotes} up, ${downvotes} down`}>
        {score}
      </span>
      <button
        type="button"
        aria-label="Downvote"
        aria-pressed={myVote === -1}
        className={myVote === -1 ? 'active-down' : ''}
        onClick={clickDown}
      >
        ▼
      </button>
    </div>
  );
}
