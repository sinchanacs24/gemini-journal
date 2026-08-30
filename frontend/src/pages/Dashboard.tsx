import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { JournalCard } from '../components/JournalCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton, Skeleton } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { backgrounds, marks } from '../assets';
import { greeting } from '../utils/format';

export function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [draft, setDraft] = useState('');
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const stats = useAsync(() => api.stats().then((r) => r.stats), []);
  const recent = useAsync(() => api.listJournals().then((r) => r.entries.slice(0, 4)), []);

  const firstName = (user?.displayName ?? '').split(' ')[0] || 'there';

  /** Starting a journal creates a real conversation, then hands over to the chat page. */
  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    const message = draft.trim();
    if (!message || starting) return;
    setStarting(true);
    setStartError(null);
    try {
      const { conversation } = await api.startConversation(message);
      navigate(`/new?c=${conversation.id}`);
    } catch (err) {
      setStartError((err as Error).message);
      setStarting(false);
    }
  };

  return (
    <>
      <header className="hero">
        <Art art={backgrounds.dashboardHero} className="hero__art" priority decorative />
        <div className="hero__scrim" />
        <div className="hero__content">
          <h1>
            {greeting()}, {firstName}
            <img src={marks.aiMark} alt="" width={26} height={26} className="hero__spark" />
          </h1>
          <p>Take a moment to reflect, plan and grow with Gemini.</p>

          <form className="compose" onSubmit={start}>
            <h2><img src={marks.aiMark} alt="" width={22} height={22} />Continue your conversation</h2>
            <p>Talk to Gemini about anything on your mind.</p>
            <label className="sr-only" htmlFor="compose">What is on your mind?</label>
            <textarea
              id="compose" value={draft} onChange={(e) => setDraft(e.target.value)}
              placeholder="What's on your mind?" maxLength={8000} rows={3}
            />
            {startError && <ErrorNote message={startError} />}
            <div className="compose__row">
              <button type="submit" className="btn" disabled={!draft.trim() || starting}>
                {starting ? 'Starting…' : 'Start journaling'} <Icon name="send" size={16} />
              </button>
            </div>
          </form>
        </div>
      </header>

      <section className="stats" aria-label="Your activity">
        {stats.loading && Array.from({ length: 4 }, (_, i) => (
          <div className="stat" key={i}><Skeleton height={28} width="50%" /><Skeleton height={12} /></div>
        ))}
        {stats.data && (
          <>
            <Stat value={stats.data.totalJournals} label="Total journals" />
            <Stat value={stats.data.totalConversations} label="Conversations" />
            <Stat
              value={stats.data.currentStreak}
              label={stats.data.currentStreak === 1 ? 'Day streak' : 'Day streak'}
              note={stats.data.longestStreak ? `Longest ${stats.data.longestStreak}` : undefined}
            />
            <Stat
              value={stats.data.entriesThisWeek}
              label="This week"
              note={`Goal ${stats.data.weeklyGoal}`}
            />
          </>
        )}
      </section>

      <section className="section">
        <h2 className="section__head">
          Recent journal entries
          <Link to="/entries">View all</Link>
        </h2>

        {recent.error && <ErrorNote message={recent.error} onRetry={recent.reload} />}

        {recent.loading && (
          <div className="cards">{Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}</div>
        )}

        {recent.data && recent.data.length === 0 && (
          <EmptyState
            kind="entries"
            title="Your story starts here."
            body="Write your first entry and it will appear here with its own artwork."
            action={<Link className="btn" to="/new">Start journaling</Link>}
          />
        )}

        {recent.data && recent.data.length > 0 && (
          <div className="cards">
            {recent.data.map((entry) => <JournalCard key={entry.id} entry={entry} />)}
          </div>
        )}
      </section>
    </>
  );
}

function Stat({ value, label, note }: { value: number; label: string; note?: string }) {
  return (
    <div className="stat">
      <b>{value}</b>
      <small>{label}</small>
      {note && <span className="stat__note">{note}</span>}
    </div>
  );
}
