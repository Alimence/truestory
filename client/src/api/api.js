// Every call to the server lives in this one file.
// VITE_API_URL is the address of the API. An empty value means "same website address".
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
const TOKEN_KEY = 'truestory_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error('Cannot reach the server. Is it running?');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

const post = (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) });

// --- Auth ---
export async function register(username, email, password) {
  const data = await post('/auth/register', { username, email, password });
  setToken(data.token);
  return data.user;
}

export async function login(email, password) {
  const data = await post('/auth/login', { email, password });
  setToken(data.token);
  return data.user;
}

export const getMe = () => request('/auth/me');

// --- Events and posts ---
export const listEvents = () => request('/events');
export const createEvent = (title, description) => post('/events', { title, description });
export const getEvent = (eventId) => request(`/events/${eventId}`);
export const getEventPosts = (eventId, sort = 'top') =>
  request(`/events/${eventId}/posts?sort=${sort}`);
export const createPost = (eventId, data) => post(`/events/${eventId}/posts`, data);
export const createAnswer = (questionId, body) => post(`/posts/${questionId}/answers`, { body });
export const votePost = (postId, value) => post(`/posts/${postId}/vote`, { value });

// --- Communities ---
export const listCommunities = () => request('/communities');
export const createCommunity = (name, description) => post('/communities', { name, description });
export const getCommunity = (id) => request(`/communities/${id}`);
export const createThread = (communityId, title, body) =>
  post(`/communities/${communityId}/threads`, { title, body });
export const getThread = (id) => request(`/threads/${id}`);
export const createComment = (threadId, body) => post(`/threads/${threadId}/comments`, { body });

// --- Profiles, reports, moderation ---
export const getProfile = (username) => request(`/users/${encodeURIComponent(username)}`);
export const createReport = (targetType, targetId, reason, details) =>
  post('/reports', { targetType, targetId, reason, details });
export const getModerationQueue = () => request('/moderation/queue');
export const getHiddenItems = () => request('/moderation/hidden');
export const resolveReport = (targetType, targetId, action, note) =>
  post('/moderation/resolve', { targetType, targetId, action, note });
