const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// TEMPORARY: which demo user is "logged in"
let demoUserId = 1;
export function setDemoUser(id) {
  demoUserId = id;
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-demo-user': String(demoUserId),
    },
  });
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

export function votePost(postId, value) {
  return request(`/posts/${postId}/vote`, {
    method: 'POST',
    body: JSON.stringify({ value }),
  });
}

export function createPost(eventId, data) {
  return request(`/events/${eventId}/posts`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}