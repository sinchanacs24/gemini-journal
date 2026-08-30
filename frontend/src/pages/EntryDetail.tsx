import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { coverFor, marks } from '../assets';
import { fullDate, readingTime, titleCase } from '../utils/format';
import { MOOD_LABEL, type Conversation, type JournalEntry } from '../types';

export function EntryDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [transcript, setTranscript] = useState<Conversation | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const state = useAsync(async () => {
    const { entry: e } = await api.getJournal(id);
    setEntry(e);
    return e;
  }, [id]);

  const current = entry ?? state.data;

  if (state.loading) return <LoadingBlock label="Opening your entry" />;
  if (state.error) return <ErrorNote message={state.error} onRetry={state.reload} />;
  if (!current) return null;

  const patch = async (changes: Partial<JournalEntry>) => {
    const previous = current;
    setEntry({ ...current, ...changes });
    try {
      const { entry: saved } = await api.updateJournal(current.id, changes);
      setEntry(saved);
    } catch (err) {
      setEntry(previous);
      setActionError((err as Error).message);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return;
    setBusy(true);
    try {
      await api.deleteJournal(current.id);
      navigate('/entries');
    } catch (err) {
      setActionError((err as Error).message);
      setBusy(false);
    }
  };

  const loadTranscript = async () => {
    setShowTranscript((v) => !v);
    if (transcript || !current.conversationId) return;
    try {
      const { conversation } = await api.getConversation(current.conversationId);
      setTranscript(conversation);
    } catch (err) {
      setActionError((err as Error).message);
    }
  };

  return (
    <article className="entry">
      <Link className="back-link" to="/entries"><Icon name="back" size={16} /> All entries</Link>

      <div className="entry__hero">
        <Art art={coverFor(current)} priority decorative />
        <div className="entry__head">
          <span className="chip chip--onart">{titleCase(current.category)}</span>
          <h1>{current.title}</h1>
          <div className="entry__meta">
            <time dateTime={current.createdAt}>{fullDate(current.createdAt)}</time>
            <span>{MOOD_LABEL[current.mood]}</span>
            <span>{readingTime(current)} min read</span>
          </div>
        </div>
      </div>

      <div className="entry__toolbar">
        <button
          type="button" className={`btn btn--ghost ${current.favorite ? 'is-on' : ''}`}
          onClick={() => void patch({ favorite: !current.favorite })}
          aria-pressed={current.favorite}
        >
          <Icon name="star" size={16} /> {current.favorite ? 'Favourited' : 'Favourite'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setEditing((v) => !v)}>
          <Icon name="edit" size={16} /> {editing ? 'Done editing' : 'Edit'}
        </button>
        {current.conversationId && (
          <button type="button" className="btn btn--ghost" onClick={() => void loadTranscript()}>
            <Icon name="chat" size={16} /> {showTranscript ? 'Hide' : 'Show'} original conversation
          </button>
        )}
        <button type="button" className="btn btn--danger" onClick={() => void remove()} disabled={busy}>
          <Icon name="trash" size={16} /> Delete
        </button>
      </div>

      {actionError && <ErrorNote message={actionError} />}

      <div className="entry__body">
        <div>
          {editing ? (
            <EditForm entry={current} onSave={patch} onDone={() => setEditing(false)} />
          ) : (
            <>
              <p className="prose">{current.summary || 'No summary was written for this entry.'}</p>

              <Section title="Key thoughts" items={current.keyThoughts} />
              <Section title="Decisions" items={current.decisions} />

              {current.actionItems.length > 0 && (
                <section className="panel">
                  <h2 className="sec">Action items</h2>
                  <ul className="checklist">
                    {current.actionItems.map((item, i) => (
                      <li key={`${item.text}-${i}`}>
                        <label>
                          <input
                            type="checkbox" checked={item.done}
                            onChange={() => void patch({
                              actionItems: current.actionItems.map((a, j) =>
                                (j === i ? { ...a, done: !a.done } : a)),
                            })}
                          />
                          <span className={item.done ? 'is-done' : ''}>{item.text}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {current.themes.length > 0 && (
                <div className="tags">
                  {current.themes.map((t) => (
                    <Link key={t} className="chip" to={`/entries?q=${encodeURIComponent(t)}`}>{t}</Link>
                  ))}
                </div>
              )}

              {showTranscript && (
                <section className="panel transcript">
                  <h2 className="sec">Original conversation</h2>
                  {!transcript && <LoadingBlock label="Loading the conversation" />}
                  {transcript?.messages.map((m, i) => (
                    <div key={i} className={`msg ${m.role === 'user' ? 'msg--you' : ''}`}>
                      <div>
                        <small>{m.role === 'model' ? 'Gemini' : 'You'}</small>
                        <div className="bubble">{m.text}</div>
                      </div>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
        </div>

        <aside className="rail">
          <div className="panel">
            <h2 className="sec"><img src={marks.aiMark} alt="" width={18} height={18} />Gemini reflection</h2>
            <p className="muted">
              Reflections look across all of your entries rather than one. Open Insights to
              generate the current one.
            </p>
            <Link className="btn btn--ghost btn--full" to="/insights">Open insights</Link>
          </div>
        </aside>
      </div>
    </article>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className="panel">
      <h2 className="sec">{title}</h2>
      <ul className="bullets">{items.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}</ul>
    </section>
  );
}

function EditForm({ entry, onSave, onDone }: {
  entry: JournalEntry;
  onSave: (patch: Partial<JournalEntry>) => Promise<void>;
  onDone: () => void;
}) {
  const [title, setTitle] = useState(entry.title);
  const [summary, setSummary] = useState(entry.summary);
  const [saving, setSaving] = useState(false);

  return (
    <div className="panel form">
      <div className="field">
        <label htmlFor="edit-title">Title</label>
        <input id="edit-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="edit-summary">Summary</label>
        <textarea id="edit-summary" rows={8} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </div>
      <div className="form__actions">
        <button
          type="button" className="btn" disabled={saving || !title.trim()}
          onClick={async () => {
            setSaving(true);
            await onSave({ title: title.trim(), summary });
            setSaving(false);
            onDone();
          }}
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onDone}>Cancel</button>
      </div>
    </div>
  );
}
