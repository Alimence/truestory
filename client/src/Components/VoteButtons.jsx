export default function VoteButtons({ score, upvotes, downvotes }) {
  return (
    <div className="votes">
      <button type="button" aria-label="Upvote" disabled>▲</button>
      <span className="score" title={`${upvotes} up, ${downvotes} down`}>
        {score}
      </span>
      <button type="button" aria-label="Downvote" disabled>▼</button>
    </div>
  );
}