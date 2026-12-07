const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function getEvent(eventId) {
  return request(`/events/${eventId}`);
}

export function getEventPosts(eventId, sort = 'top') {
  return request(`/events/${eventId}/posts?sort=${sort}`);
}