import { useEffect, useState } from 'react';
import { getToken, clearToken, getMe } from './api/api.js';
import useHashRoute, { navigate } from './hooks/useHashRoute.js';
import HomePage from './pages/HomePage.jsx';
import EventPage from './pages/EventPage.jsx';
import CommunityPage from './pages/CommunityPage.jsx';
import ThreadPage from './pages/ThreadPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import ModerationPage from './pages/ModerationPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

function NotFound() {
  return (
    <main className="page">
      <p className="panel hint">
        That page does not exist. <a href="#/">Go to the home page</a>.
      </p>
    </main>
  );
}

// "12" -> 12, anything else -> null
const toId = (value) => (/^\d+$/.test(value ?? '') ? Number(value) : null);

export default function App() {
  const [user, setUser] = useState(null);
  // We only need to wait if a saved token has to be checked
  const [booting, setBooting] = useState(() => Boolean(getToken()));
  const [section, param] = useHashRoute();

  // On page load: if a token is saved, find out who it belongs to
  useEffect(() => {
    if (!getToken()) return;
    getMe()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setBooting(false));
  }, []);

  function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser);
    navigate('/');
  }

  function handleLogout() {
    clearToken();
    setUser(null);
    navigate('/');
  }

  if (booting) return <p className="status">Loading…</p>;

  const isModerator = user && (user.role === 'moderator' || user.role === 'admin');

  let page;
  if (!section) page = <HomePage user={user} />;
  else if (section === 'events' && toId(param)) page = <EventPage key={param} eventId={toId(param)} user={user} />;
  else if (section === 'communities' && toId(param)) page = <CommunityPage key={param} communityId={toId(param)} user={user} />;
  else if (section === 'threads' && toId(param)) page = <ThreadPage key={param} threadId={toId(param)} user={user} />;
  else if (section === 'users' && param) page = <ProfilePage key={param} username={param} />;
  else if (section === 'moderation') page = <ModerationPage user={user} />;
  else if (section === 'login') page = <LoginPage onSuccess={handleAuthSuccess} />;
  else if (section === 'register') page = <RegisterPage onSuccess={handleAuthSuccess} />;
  else page = <NotFound />;

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <nav className="topbar" aria-label="Main">
        <a className="brand" href="#/">TrueStory</a>
        <div className="nav-links">
          <a href="#/">Explore</a>
          <a href="#/">Communities</a>
          {isModerator && <a href="#/moderation">Moderation</a>}
          {user ? (
            <>
              <a href={`#/users/${encodeURIComponent(user.username)}`}>{user.username}</a>
              <button type="button" className="link-button" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <a href="#/login">Log in</a>
              <a href="#/register">Register</a>
            </>
          )}
        </div>
      </nav>
      <div className="holiday-strip" aria-label="Christmas season">
        <span>✦</span> TrueStory · Christmas Edition 2026 <span>❄</span> Evidence brings us together <span>✦</span>
      </div>
      <div id="main">{page}</div>
    </>
  );
}
