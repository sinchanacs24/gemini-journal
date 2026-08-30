import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { JournalCard } from '../components/JournalCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { CATEGORIES, MOODS, MOOD_LABEL, type JournalEntry } from '../types';
import { titleCase } from '../utils/format';

export function Entries() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const mood = params.get('mood') ?? '';
  const favorite = params.get('favorite') === 'true';
  const from = params.get('from') ?? '';

  const [entries, setEntries] = useState<JournalEntry[] | null>(null);

  const state = useAsync(async () => {
    const { entries: rows } = await api.listJournals({ q, category, mood, favorite, from });
    setEntries(rows);
    return rows;
  }, [q, category, mood, favorite, from]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const toggleFavorite = async (entry: JournalEntry) => {
    // Optimistic flip; reverted if the request fails.
    setEntries((rows) =>
      rows?.map((e) => (e.id === entry.id ? { ...e, favorite: !e.favorite } : e)) ?? rows);
    try {
      await api.updateJournal(entry.id, { favorite: !entry.favorite });
    } catch {
      setEntries((rows) =>
        rows?.map((e) => (e.id === entry.id ? { ...e, favorite: entry.favorite } : e)) ?? rows);
    }
  };

  const filtered = entries ?? state.data;
  const hasFilters = Boolean(q || category || mood || favorite || from);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>My entries</h1>
          <p>Everything you have written, searchable by title, summary and theme.</p>
        </div>
        <Link className="btn" to="/new">New journal</Link>
      </header>

      <div className="filters panel">
        <label className="sr-only" htmlFor="q">Search entries</label>
        <input
          id="q" type="search" value={q} placeholder="Search title, summary or theme"
          onChange={(e) => update('q', e.target.value)}
        />
        <select value={category} onChange={(e) => update('category', e.target.value)}
                aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}
        </select>
        <select value={mood} onChange={(e) => update('mood', e.target.value)}
                aria-label="Filter by mood">
          <option value="">Any mood</option>
          {MOODS.map((m) => <option key={m} value={m}>{MOOD_LABEL[m]}</option>)}
        </select>
        <label className="check">
          <input
            type="checkbox" checked={favorite}
            onChange={(e) => update('favorite', e.target.checked ? 'true' : '')}
          />
          Favourites
        </label>
        <label className="sr-only" htmlFor="from">Written since</label>
        <input id="from" type="date" value={from.slice(0, 10)}
               onChange={(e) => update('from', e.target.value ? `${e.target.value}T00:00:00.000Z` : '')} />
        {hasFilters && (
          <button type="button" className="btn btn--ghost" onClick={() => setParams({}, { replace: true })}>
            Clear
          </button>
        )}
      </div>

      {state.error && <ErrorNote message={state.error} onRetry={state.reload} />}

      {state.loading && (
        <div className="cards">{Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}</div>
      )}

      {!state.loading && filtered && filtered.length === 0 && (
        hasFilters
          ? (
            <EmptyState
              kind="results"
              title="Nothing matched your search."
              body="Try a shorter phrase, or clear the filters to see everything."
              action={
                <button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </button>
              }
            />
          )
          : (
            <EmptyState
              kind="entries"
              title="Your story starts here."
              body="Talk something through with Gemini and save it as your first entry."
              action={<Link className="btn" to="/new">Start journaling</Link>}
            />
          )
      )}

      {!state.loading && filtered && filtered.length > 0 && (
        <div className="cards">
          {filtered.map((entry) => (
            <JournalCard key={entry.id} entry={entry} onToggleFavorite={toggleFavorite} />
          ))}
        </div>
      )}
    </>
  );
}
