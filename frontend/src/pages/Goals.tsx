import { useState } from 'react';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { shortDate } from '../utils/format';
import type { Goal } from '../types';

export function Goals() {
  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const state = useAsync(async () => {
    const { goals: rows } = await api.listGoals();
    setGoals(rows);
    return rows;
  }, []);

  const list = goals ?? state.data ?? [];

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const { goal } = await api.createGoal({
        title: title.trim(),
        description: description.trim(),
        targetDate: targetDate ? new Date(targetDate).toISOString() : null,
        progress: 0,
      });
      setGoals([goal, ...list]);
      setTitle(''); setDescription(''); setTargetDate('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const setProgress = async (goal: Goal, progress: number) => {
    setGoals(list.map((g) => (g.id === goal.id ? { ...g, progress } : g)));
    try {
      await api.updateGoal(goal.id, { progress });
    } catch (err) {
      setGoals(list);
      setError((err as Error).message);
    }
  };

  const remove = async (goal: Goal) => {
    if (!window.confirm(`Delete "${goal.title}"?`)) return;
    const previous = list;
    setGoals(list.filter((g) => g.id !== goal.id));
    try {
      await api.deleteGoal(goal.id);
    } catch (err) {
      setGoals(previous);
      setError((err as Error).message);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Goals</h1>
          <p>A few things you are working towards, and how far along they are.</p>
        </div>
      </header>

      <form className="panel form form--inline" onSubmit={create}>
        <div className="field">
          <label htmlFor="goal-title">Goal</label>
          <input id="goal-title" value={title} maxLength={120} required
                 placeholder="Ship the ideathon build" onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="goal-desc">Description</label>
          <input id="goal-desc" value={description} maxLength={1000}
                 placeholder="What does done look like?" onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="goal-date">Target date</label>
          <input id="goal-date" type="date" value={targetDate}
                 onChange={(e) => setTargetDate(e.target.value)} />
        </div>
        <button type="submit" className="btn" disabled={!title.trim() || saving}>
          {saving ? 'Adding…' : 'Add goal'}
        </button>
      </form>

      {error && <ErrorNote message={error} />}
      {state.error && <ErrorNote message={state.error} onRetry={state.reload} />}
      {state.loading && <LoadingBlock label="Loading your goals" />}

      {!state.loading && list.length === 0 && (
        <EmptyState
          kind="goals"
          title="No goals yet."
          body="Add one above. Progress you record here shows up in your insights."
        />
      )}

      <div className="goals">
        {list.map((goal) => (
          <article key={goal.id} className="panel goal">
            <div className="goal__head">
              <h2>{goal.title}</h2>
              <button type="button" className="icon-btn" onClick={() => void remove(goal)}
                      aria-label={`Delete goal: ${goal.title}`}>
                <Icon name="trash" size={16} />
              </button>
            </div>
            {goal.description && <p>{goal.description}</p>}
            {goal.targetDate && <small className="muted">Target {shortDate(goal.targetDate)}</small>}

            <label className="goal__progress">
              <span>Progress <b>{goal.progress}%</b></span>
              <input
                type="range" min={0} max={100} step={5} value={goal.progress}
                onChange={(e) => void setProgress(goal, Number(e.target.value))}
                aria-label={`Progress for ${goal.title}`}
              />
            </label>
          </article>
        ))}
      </div>
    </>
  );
}
