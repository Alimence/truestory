import { useEffect, useState } from 'react';

// Turns "#/events/1" into ["events", "1"]
function parse(hash) {
  return hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map((part) => decodeURIComponent(part));
}

export function navigate(path) {
  window.location.hash = path;
}

export default function useHashRoute() {
  const [parts, setParts] = useState(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => setParts(parse(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return parts;
}
