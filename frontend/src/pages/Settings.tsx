import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import { ErrorNote } from '../components/ErrorNote';
import { useTheme } from '../hooks/useTheme';
import { marks } from '../assets';

export function Settings() {
  const { user, signOutUser } = useAuth();
  const { theme, toggle } = useTheme();
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notify, setNotify] = useState(false);

  /** Downloads the caller's own data. The server scopes the export to their uid. */
  const exportData = async () => {
    setExporting(true);
    setError(null);
    try {
      const blob = await api.exportData();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gemini-journal-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Your profile, how the app looks, and what happens to your data.</p>
        </div>
      </header>

      <div className="settings">
        <section className="panel">
          <h2 className="sec">Profile</h2>
          <div className="me me--lg">
            {user?.photoURL
              ? <img className="avatar" src={user.photoURL} alt="" width={52} height={52}
                     referrerPolicy="no-referrer" />
              : <span className="avatar avatar--fallback" aria-hidden="true">
                  {(user?.displayName ?? '?').charAt(0).toUpperCase()}
                </span>}
            <span className="me__text">
              {user?.displayName ?? 'Signed in'}
              <small>{user?.email}</small>
            </span>
          </div>
          <p className="muted">
            Your name and photo come from your Google account. Change them there and they update here.
          </p>
        </section>

        <section className="panel">
          <h2 className="sec">Appearance</h2>
          <div className="setting-row">
            <span>
              Theme
              <small>{theme === 'dark' ? 'Dark' : 'Light'}</small>
            </span>
            <button type="button" className="btn btn--ghost" onClick={toggle}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
              Switch to {theme === 'dark' ? 'light' : 'dark'}
            </button>
          </div>
        </section>

        <section className="panel">
          <h2 className="sec">Notifications</h2>
          <div className="setting-row">
            <span>
              Daily writing reminder
              <small>A nudge at your usual writing time.</small>
            </span>
            <label className="switch">
              <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
              <span aria-hidden="true" />
              <span className="sr-only">Enable daily writing reminder</span>
            </label>
          </div>
          {notify && (
            <p className="muted">
              Reminders are stored as a preference only. Scheduled delivery needs a Cloud Scheduler
              job, which is not part of this deployment.
            </p>
          )}
        </section>

        <section className="panel">
          <h2 className="sec">
            <img src={marks.privacyShield} alt="" width={18} height={14} />Privacy
          </h2>
          <ul className="bullets">
            <li>Entries are stored under your account and readable only by you.</li>
            <li>Firestore rules reject any read or write to another account, and the API checks it again.</li>
            <li>Your writing is never used to train a model.</li>
            <li>Conversations are sent to Gemini to generate replies and summaries, and nothing else.</li>
          </ul>
        </section>

        <section className="panel">
          <h2 className="sec">Account</h2>
          {error && <ErrorNote message={error} />}
          <div className="setting-row">
            <span>
              Export your data
              <small>Every entry, conversation and goal as JSON.</small>
            </span>
            <button type="button" className="btn btn--ghost" onClick={() => void exportData()}
                    disabled={exporting}>
              <Icon name="download" size={16} /> {exporting ? 'Preparing…' : 'Export'}
            </button>
          </div>
          <div className="setting-row">
            <span>
              Sign out
              <small>You will need to sign in again to read your journal.</small>
            </span>
            <button type="button" className="btn btn--ghost" onClick={() => void signOutUser()}>
              <Icon name="logout" size={16} /> Log out
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
