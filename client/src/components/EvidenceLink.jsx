export default function EvidenceLink({ evidence }) {
  // Only allow normal web links, never things like "javascript:..."
  const isSafe = /^https?:\/\//i.test(evidence.url);

  if (!isSafe) {
    return <li className="evidence">{evidence.description || 'Invalid link'}</li>;
  }

  return (
    <li className="evidence">
      <a href={evidence.url} target="_blank" rel="noopener noreferrer">
        {evidence.description || evidence.url}
      </a>
    </li>
  );
}
