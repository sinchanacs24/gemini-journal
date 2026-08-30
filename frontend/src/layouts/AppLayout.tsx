import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from '../components/Icon';
import { PrivacyCard } from '../components/PrivacyCard';
import { marks } from '../assets';
import { useTheme } from '../hooks/useTheme';

const NAV = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/new', label: 'New journal', icon: 'plus' },
  { to: '/entries', label: 'My entries', icon: 'book' },
  { to: '/conversations', label: 'Conversations', icon: 'chat' },
  { to: '/insights', label: 'Insights', icon: 'chart' },
  { to: '/calendar', label: 'Calendar', icon: 'calendar' },
  { to: '/goals', label: 'Goals', icon: 'target' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
] as const;

export function AppLayout() {
  const { user, signOutUser } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/entries?q=${encodeURIComponent(query.trim())}`);
    setDrawerOpen(false);
  };

  return (
    <div className="app">
      <a href="#main" className="skip-link">Skip to content</a>

      <aside className={`sidebar ${drawerOpen ? 'is-open' : ''}`} id="sidebar">
        <div className="sidebar__brand">
          <img src={marks.aiMark} alt="" width={32} height={32} />
          <span>
            Gemini Journal
            <small>Your personal AI companion</small>
          </span>
        </div>

        <nav className="sidebar__nav" aria-label="Main">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__foot">
          <PrivacyCard />
          <div className="me">
            {user?.photoURL
              ? <img className="avatar" src={user.photoURL} alt="" width={36} height={36} referrerPolicy="no-referrer" />
              : <span className="avatar avatar--fallback" aria-hidden="true">
                  {(user?.displayName ?? user?.email ?? '?').charAt(0).toUpperCase()}
                </span>}
            <span className="me__text">
              {user?.displayName ?? 'Signed in'}
              <small>{user?.email}</small>
            </span>
          </div>
          <button type="button" className="btn btn--ghost btn--full" onClick={() => void signOutUser()}>
            <Icon name="logout" size={16} /> Log out
          </button>
        </div>
      </aside>

      {drawerOpen && <div className="scrim" onClick={() => setDrawerOpen(false)} aria-hidden="true" />}

      <div className="main">
        <header className="topbar">
          <button
            type="button" className="icon-btn only-mobile" aria-label="Open navigation"
            aria-expanded={drawerOpen} aria-controls="sidebar"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            <Icon name="menu" />
          </button>

          <form className="search" role="search" onSubmit={submitSearch}>
            <Icon name="search" size={17} />
            <input
              type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search entries, thoughts…" aria-label="Search your entries"
            />
          </form>

          <button
            type="button" className="icon-btn" onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>

          <span className="chip chip--secure">
            <img src={marks.privacyShield} alt="" width={15} height={12} /> Private &amp; secure
          </span>
        </header>

        <main id="main" className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
