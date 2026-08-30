import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { dayKey, shortDate, titleCase } from '../utils/format';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Calendar() {
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [selected, setSelected] = useState<string | null>(null);

  const state = useAsync(() => api.listJournals().then((r) => r.entries), []);
  const entries = state.data ?? [];

  const byDay = useMemo(() => {
    const map = new Map<string, typeof entries>();
    for (const e of entries) {
      const k = dayKey(e.createdAt);
      map.set(k, [...(map.get(k) ?? []), e]);
    }
    return map;
  }, [entries]);

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday-first offset.
    const lead = (first.getDay() + 6) % 7;
    return [
      ...Array.from({ length: lead }, () => null),
      ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
    ];
  }, [cursor]);

  const shift = (delta: number) =>
    setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1));

  const selectedEntries = selected ? byDay.get(selected) ?? [] : [];
  const monthLabel = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Calendar</h1>
          <p>Where your writing landed. Pick a day to read what you wrote.</p>
        </div>
        <div className="range" role="group" aria-label="Change month">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month">
            <Icon name="back" size={16} />
          </button>
          <span className="range__label" aria-live="polite">{monthLabel}</span>
          <button type="button" onClick={() => shift(1)} aria-label="Next month">
            <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>
              <Icon name="back" size={16} />
            </span>
          </button>
        </div>
      </header>

      {state.error && <ErrorNote message={state.error} onRetry={state.reload} />}
      {state.loading && <LoadingBlock label="Loading your calendar" />}

      {!state.loading && entries.length === 0 && (
        <EmptyState
          kind="entries"
          title="Nothing on the calendar yet."
          body="Once you save entries, the days you wrote will light up here."
          action={<Link className="btn" to="/new">Write an entry</Link>}
        />
      )}

      {!state.loading && entries.length > 0 && (
        <div className="calendar-wrap">
          <div className="panel">
            <div className="cal-head">{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>
            <div className="cal-grid">
              {cells.map((date, i) => {
                if (!date) return <span key={`pad-${i}`} className="cal-cell is-empty" />;
                const key = date.toISOString().slice(0, 10);
                const count = byDay.get(key)?.length ?? 0;
                const isToday = key === new Date().toISOString().slice(0, 10);
                return (
                  <button
                    key={key} type="button"
                    className={`cal-cell ${count ? 'has-entries' : ''} ${selected === key ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`}
                    onClick={() => setSelected(key)}
                    aria-label={`${shortDate(date.toISOString())}, ${count} entr${count === 1 ? 'y' : 'ies'}`}
                    aria-pressed={selected === key}
                  >
                    <span>{date.getDate()}</span>
                    {count > 0 && <i aria-hidden="true">{count}</i>}
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="panel">
            <h2 className="sec">{selected ? shortDate(`${selected}T00:00:00`) : 'Pick a day'}</h2>
            {!selected && <p className="muted">Days with a marker have entries.</p>}
            {selected && selectedEntries.length === 0 && (
              <p className="muted">Nothing written on this day.</p>
            )}
            <ul className="rows rows--compact">
              {selectedEntries.map((e) => (
                <li key={e.id}>
                  <Link to={`/entries/${e.id}`}>
                    <b>{e.title}</b>
                    <small>{titleCase(e.category)}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </>
  );
}
