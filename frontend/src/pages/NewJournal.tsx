import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import { GeminiTyping } from '../components/GeminiTyping';
import { ErrorNote } from '../components/ErrorNote';
import { LoadingBlock } from '../components/Skeleton';
import { marks } from '../assets';
import { timeOnly, titleCase } from '../utils/format';
import {
  CATEGORIES, MOODS, MOOD_LABEL,
  type Category, type ChatMessage, type Conversation, type DraftSummary, type Mood,
} from '../types';

type Phase = 'chat' | 'review';

/**
 * The journaling flow: a multi-turn conversation, then a Gemini-generated
 * summary the person edits before anything is saved.
 */
export function NewJournal() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const conversationId = params.get('c');

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(Boolean(conversationId));
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('chat');
  const [draft, setDraft] = useState<DraftSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    api.getConversation(conversationId)
      .then(({ conversation: c }) => {
        if (!active) return;
        setConversation(c);
        setMessages(c.messages);
      })
      .catch((err) => active && setError((err as Error).message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [conversationId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, sending]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setInput('');
    setError(null);
    setSending(true);
    // Optimistic: the person sees their own words immediately.
    setMessages((m) => [...m, { role: 'user', text, createdAt: new Date().toISOString() }]);

    try {
      if (!conversation) {
        const { conversation: created } = await api.startConversation(text);
        setConversation(created);
        setMessages(created.messages);
        setParams({ c: created.id }, { replace: true });
      } else {
        const { conversation: updated } = await api.sendMessage(conversation.id, text);
        if (updated) { setConversation(updated); setMessages(updated.messages); }
      }
    } catch (err) {
      setError((err as Error).message);
      setMessages((m) => m.slice(0, -1));
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  const finish = async () => {
    if (!conversation) return;
    setError(null);
    setSaving(true);
    try {
      const { draft: d } = await api.summarise(conversation.id);
      setDraft(d);
      setPhase('review');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    if (!draft || !conversation) return;
    setSaving(true);
    setError(null);
    try {
      const { entry } = await api.createJournal({
        ...draft,
        actionItems: draft.actionItems.map((text) => ({ text, done: false })),
        conversationId: conversation.id,
      });
      navigate(`/entries/${entry.id}`);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  if (loading) return <LoadingBlock label="Opening the conversation" />;

  if (phase === 'review' && draft) {
    return (
      <ReviewDraft
        draft={draft} onChange={setDraft} onSave={save} saving={saving} error={error}
        onBack={() => setPhase('chat')}
      />
    );
  }

  return (
    <div className="chat-page">
      <header className="page-head">
        <div>
          <h1>{conversation?.title ?? 'New journal'}</h1>
          <p>Think out loud. When you are done, Gemini will draft a summary you can edit.</p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="btn" onClick={() => void finish()} disabled={saving}>
            {saving ? 'Summarising…' : 'Finish & summarise'}
          </button>
        )}
      </header>

      <div className="thread">
        {messages.length === 0 && (
          <div className="thread__intro">
            <img src={marks.aiOrb} alt="" width={54} height={54} />
            <p>What is on your mind today? Start anywhere — a worry, a decision, or how the day went.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={`${m.createdAt}-${i}`} className={`msg ${m.role === 'user' ? 'msg--you' : ''}`}>
            {m.role === 'model' && <img src={marks.aiMark} alt="" width={24} height={24} />}
            <div>
              <small>{m.role === 'model' ? 'Gemini' : 'You'} · {timeOnly(m.createdAt)}</small>
              <div className="bubble">{m.text}</div>
            </div>
          </div>
        ))}

        {sending && <GeminiTyping />}
        <div ref={endRef} />
      </div>

      {error && <ErrorNote message={error} />}

      <form className="composer" onSubmit={send}>
        <label className="sr-only" htmlFor="msg">Your message</label>
        <textarea
          id="msg" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Continue the conversation…" rows={2} maxLength={8000}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(e); }
          }}
        />
        <button type="submit" className="btn btn--round" disabled={!input.trim() || sending}
                aria-label="Send message">
          <Icon name="send" />
        </button>
      </form>
    </div>
  );
}

/** Nothing reaches Firestore until the person has seen and approved it. */
function ReviewDraft({ draft, onChange, onSave, onBack, saving, error }: {
  draft: DraftSummary;
  onChange: (d: DraftSummary) => void;
  onSave: () => void;
  onBack: () => void;
  saving: boolean;
  error: string | null;
}) {
  const set = <K extends keyof DraftSummary>(key: K, value: DraftSummary[K]) =>
    onChange({ ...draft, [key]: value });

  const listField = (key: 'keyThoughts' | 'decisions' | 'actionItems' | 'themes', label: string) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <textarea
        id={key} rows={3} value={draft[key].join('\n')}
        onChange={(e) => set(key, e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))}
        placeholder="One per line"
      />
    </div>
  );

  return (
    <div className="review">
      <header className="page-head">
        <div>
          <h1>Review your entry</h1>
          <p>Gemini drafted this from your conversation. Edit anything before you save it.</p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          <Icon name="back" size={16} /> Back to chat
        </button>
      </header>

      <div className="panel form">
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" value={draft.title} maxLength={120}
                 onChange={(e) => set('title', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="summary">Summary</label>
          <textarea id="summary" rows={5} value={draft.summary}
                    onChange={(e) => set('summary', e.target.value)} />
        </div>

        {listField('keyThoughts', 'Key thoughts')}
        {listField('decisions', 'Decisions')}
        {listField('actionItems', 'Action items')}
        {listField('themes', 'Themes')}

        <div className="field-row">
          <div className="field">
            <label htmlFor="mood">Mood</label>
            <select id="mood" value={draft.mood}
                    onChange={(e) => set('mood', e.target.value as Mood)}>
              {MOODS.map((m) => <option key={m} value={m}>{MOOD_LABEL[m]}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" value={draft.category}
                    onChange={(e) => set('category', e.target.value as Category)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}
            </select>
          </div>
        </div>

        {error && <ErrorNote message={error} />}

        <div className="form__actions">
          <button type="button" className="btn" onClick={onSave} disabled={saving || !draft.title.trim()}>
            {saving ? 'Saving…' : 'Save to my journal'}
          </button>
        </div>
      </div>
    </div>
  );
}
