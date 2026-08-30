import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { relativeDate } from '../utils/format';
import type { ConversationSummaryRow } from '../types';

export function Conversations() {
  const [rows, setRows] = useState<ConversationSummaryRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const state = useAsync(async () => {
    const { conversations } = await api.listConversations();
    setRows(conversations);
    return conversations;
  }, []);

  const remove = async (id: string) => {
    if (!window.confirm('Delete this conversation? The journal entry it produced is kept.')) return;
    const previous = rows;
    setRows((r) => r?.filter((c) => c.id !== id) ?? r);
    try {
      await api.deleteConversation(id);
    } catch (err) {
      setRows(previous ?? null);
      setError((err as Error).message);
    }
  };

  const list = rows ?? state.data;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Conversations</h1>
          <p>Every thread you have had with Gemini. Pick one up where you left it.</p>
        </div>
        <Link className="btn" to="/new">New conversation</Link>
      </header>

      {state.error && <ErrorNote message={state.error} onRetry={state.reload} />}
      {error && <ErrorNote message={error} />}
      {state.loading && <LoadingBlock label="Loading conversations" />}

      {!state.loading && list && list.length === 0 && (
        <EmptyState
          kind="conversations"
          title="No conversations yet."
          body="Start one and it will be saved here so you can continue it any time."
          action={<Link className="btn" to="/new">Start a conversation</Link>}
        />
      )}

      {list && list.length > 0 && (
        <ul className="rows">
          {list.map((c) => (
            <li key={c.id} className="row">
              <div className="row__main">
                <h2><Link to={`/new?c=${c.id}`}>{c.title}</Link></h2>
                <p>{c.lastMessage || 'No messages yet.'}</p>
                <small>
                  {relativeDate(c.updatedAt)} · {c.messageCount} message{c.messageCount === 1 ? '' : 's'}
                  {c.journalEntryId && (
                    <> · <Link to={`/entries/${c.journalEntryId}`}>saved as an entry</Link></>
                  )}
                </small>
              </div>
              <div className="row__actions">
                <Link className="btn btn--ghost" to={`/new?c=${c.id}`}>Continue</Link>
                <button
                  type="button" className="icon-btn" onClick={() => void remove(c.id)}
                  aria-label={`Delete conversation: ${c.title}`}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
