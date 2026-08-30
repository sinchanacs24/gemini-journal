import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { BarList, ConsistencyGrid, MoodLine, ThemeRing } from '../components/Charts';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { marks } from '../assets';
import { titleCase } from '../utils/format';

type Range = 7 | 30 | 90;

/**
 * Personal Growth Insights. Everything here is derived from the signed-in
 * person's own entries, and the reflection is generated on request rather than
 * on every visit, because it costs a Gemini call.
 */
export function Insights() {
  const [days, setDays] = useState<Range>(30);
  const [reflection, setReflection] = useState<string | null>(null);
  const [reflectionNote, setReflectionNote] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const state = useAsync(() => api.insights(days).then((r) => r.insights), [days]);

  const reflect = async () => {
    setThinking(true);
    setError(null);
    setReflectionNote(null);
    try {
      const res = await api.reflection(days);
      setReflection(res.reflection);
      if (!res.reflection) setReflectionNote(res.reason ?? null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setThinking(false);
    }
  };

  const i = state.data;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Personal growth insights</h1>
          <p>Patterns across your own entries. Nothing here is compared with anyone else.</p>
        </div>
        <div className="range" role="group" aria-label="Time range">
          {([7, 30, 90] as Range[]).map((d) => (
            <button
              key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}
            >
              {d} days
            </button>
          ))}
        </div>
      </header>

      {state.error && <ErrorNote message={state.error} onRetry={state.reload} />}
      {state.loading && <LoadingBlock label="Working out your patterns" />}

      {i && i.stats.totalJournals === 0 && (
        <EmptyState
          kind="insights"
          title="Keep journaling and Gemini will discover patterns over time."
          body="Insights appear once you have written a few entries."
          action={<Link className="btn" to="/new">Write an entry</Link>}
        />
      )}

      {i && i.stats.totalJournals > 0 && (
        <div className="insights">
          <div className="kpis">
            <Kpi value={i.stats.totalJournals} label="Entries" />
            <Kpi value={i.stats.currentStreak} label="Day streak"
                 note={`Longest ${i.stats.longestStreak}`} />
            <Kpi value={i.reflectionPatterns.averageWords} label="Words per entry" />
            <Kpi
              value={`${i.actionItems.done}/${i.actionItems.total}`}
              label="Action items done"
            />
          </div>

          <section className="panel col-5">
            <h2 className="sec"><img src={marks.aiMark} alt="" width={18} height={18} />Recurring themes</h2>
            {i.themes.length
              ? <ThemeRing data={i.themes} total={i.stats.totalJournals} />
              : <p className="muted">Themes appear once Gemini has tagged a few entries.</p>}
          </section>

          <section className="panel col-7">
            <h2 className="sec">Mood over {days} days</h2>
            {i.moodSeries.length > 1
              ? <MoodLine series={i.moodSeries} />
              : <p className="muted">Two or more entries in this range are needed to draw a trend.</p>}
          </section>

          <section className="panel col-6">
            <h2 className="sec">Repeated topics</h2>
            {i.repeatedTopics.length
              ? (
                <BarList rows={i.repeatedTopics.map((t) => ({
                  label: t.theme,
                  value: t.count,
                  max: i.repeatedTopics[0]?.count ?? 1,
                }))} />
              )
              : <p className="muted">Nothing has come up more than once yet.</p>}
          </section>

          <section className="panel col-6">
            <h2 className="sec">Open action items</h2>
            {i.actionItems.open.length
              ? <ul className="bullets">{i.actionItems.open.map((t, n) => <li key={n}>{t}</li>)}</ul>
              : <p className="muted">Nothing outstanding. {i.actionItems.total > 0 && 'All caught up.'}</p>}
          </section>

          <section className="panel">
            <h2 className="sec">Journaling consistency</h2>
            <ConsistencyGrid data={i.consistency} />
            <p className="muted">
              {i.reflectionPatterns.commonHour !== null && (
                <>You usually write around {formatHour(i.reflectionPatterns.commonHour)}. </>
              )}
              {i.reflectionPatterns.entriesWithDecisions} of your entries recorded a decision.
            </p>
          </section>

          <section className="panel reflection col-8">
            <h2 className="sec"><img src={marks.aiMark} alt="" width={18} height={18} />Gemini reflection</h2>
            {reflection && <blockquote>{reflection}</blockquote>}
            {reflectionNote && <p className="muted">{reflectionNote}</p>}
            {!reflection && !reflectionNote && (
              <p className="muted">
                Ask Gemini to look across your recent entries and name what it sees.
              </p>
            )}
            {error && <ErrorNote message={error} />}
            <button type="button" className="btn" onClick={() => void reflect()} disabled={thinking}>
              {thinking ? 'Thinking…' : reflection ? 'Reflect again' : 'Generate reflection'}
            </button>
          </section>

          <section className="panel col-4">
            <h2 className="sec">Categories</h2>
            <ul className="legend legend--plain">
              {i.categories.map((c) => (
                <li key={c.category}>{titleCase(c.category)}<b>{c.count}</b></li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

const formatHour = (h: number) =>
  new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' });

function Kpi({ value, label, note }: { value: number | string; label: string; note?: string }) {
  return (
    <div className="kpi">
      <b>{value}</b>
      <small>{label}</small>
      {note && <span className="stat__note">{note}</span>}
    </div>
  );
}
