import { useEffect, useState } from 'react';
import { getToken, clearToken, getMe } from './api/api.js';
import EventPage from './pages/EventPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('event'); // 'event' | 'login' | 'register'
  const [booting, setBooting] = useState(true);

  // On page load: if a token is saved, find out who it belongs to
  useEffect(() => {
    if (!getToken()) {
      setBooting(false);
      return;
    }
    getMe()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setBooting(false));
  }, []);

  function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser);
    setView('event');
  }

  function handleLogout() {
    clearToken();
    setUser(null);
    setView('event');
  }

  if (booting) return <p className="status">Loading…</p>;

  return (
    <>
      <nav className="topbar">
        <strong>TrueStory</strong>
        <div>
          {user ? (
            <>
              <span className="meta">Logged in as {user.username}</span>{' '}
              <button type="button" className="link-button" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <button type="button" className="link-button" onClick={() => setView('login')}>
                Log in
              </button>{' '}
              <button type="button" className="link-button" onClick={() => setView('register')}>
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {view === 'login' && (
        <LoginPage onSuccess={handleAuthSuccess} onSwitch={() => setView('register')} />
      )}
      {view === 'register' && (
        <RegisterPage onSuccess={handleAuthSuccess} onSwitch={() => setView('login')} />
      )}
      {view === 'event' && (
        <EventPage eventId={1} user={user} onLoginClick={() => setView('login')} />
      )}
    </>
  );
}