import type {
  Conversation, ConversationSummaryRow, DraftSummary, Goal, Insights, JournalEntry, Stats,
} from '../types';

const BASE = import.meta.env.VITE_API_BASE_URL ?? '';

type TokenProvider = () => Promise<string | null>;
let getToken: TokenProvider = async () => null;

/** Wired up by AuthProvider so every request carries a fresh Firebase ID token. */
export function setTokenProvider(fn: TokenProvider) { getToken = fn; }

export class ApiError extends Error {
  constructor(public status: number, message: string, public code = 'error') {
    super(message);
    this.name = 'ApiError';
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  if (!token) throw new ApiError(401, 'Sign in to continue.', 'unauthorized');

  const res = await fetch(`${BASE}/api${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = (body as { error?: { message?: string; code?: string } }).error;
    throw new ApiError(res.status, err?.message ?? 'Something went wrong.', err?.code ?? 'error');
  }
  return body as T;
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

export interface JournalQuery {
  q?: string;
  category?: string;
  mood?: string;
  favorite?: boolean;
  from?: string;
  to?: string;
}

export const api = {
  me: () => call<{ user: { uid: string; email: string | null; name: string | null } }>('/account/me'),

  listJournals: (query: JournalQuery = {}) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== '' && v !== false) params.set(k, String(v));
    }
    const qs = params.toString();
    return call<{ entries: JournalEntry[] }>(`/journals${qs ? `?${qs}` : ''}`);
  },
  getJournal: (id: string) => call<{ entry: JournalEntry }>(`/journals/${id}`),
  createJournal: (entry: Partial<JournalEntry>) =>
    call<{ entry: JournalEntry }>('/journals', json('POST', entry)),
  updateJournal: (id: string, patch: Partial<JournalEntry>) =>
    call<{ entry: JournalEntry }>(`/journals/${id}`, json('PATCH', patch)),
  deleteJournal: (id: string) => call<void>(`/journals/${id}`, json('DELETE')),

  listConversations: () => call<{ conversations: ConversationSummaryRow[] }>('/conversations'),
  getConversation: (id: string) => call<{ conversation: Conversation }>(`/conversations/${id}`),
  startConversation: (message: string) =>
    call<{ conversation: Conversation }>('/conversations', json('POST', { message })),
  sendMessage: (id: string, message: string) =>
    call<{ conversation: Conversation; reply: string }>(
      `/conversations/${id}/messages`, json('POST', { message }),
    ),
  summarise: (id: string) =>
    call<{ draft: DraftSummary }>(`/conversations/${id}/summary`, json('POST')),
  deleteConversation: (id: string) => call<void>(`/conversations/${id}`, json('DELETE')),

  stats: () => call<{ stats: Stats }>('/insights/stats'),
  insights: (days: 7 | 30 | 90 = 30) => call<{ insights: Insights }>(`/insights?days=${days}`),
  reflection: (days: 7 | 30 | 90 = 30) =>
    call<{ reflection: string | null; reason?: string }>(
      `/insights/reflection?days=${days}`, json('POST'),
    ),

  listGoals: () => call<{ goals: Goal[] }>('/goals'),
  createGoal: (goal: Partial<Goal>) => call<{ goal: Goal }>('/goals', json('POST', goal)),
  updateGoal: (id: string, patch: Partial<Goal>) =>
    call<{ goal: Goal }>(`/goals/${id}`, json('PATCH', patch)),
  deleteGoal: (id: string) => call<void>(`/goals/${id}`, json('DELETE')),

  /** Downloads the caller's own data. The server scopes it to their uid. */
  async exportData(): Promise<Blob> {
    const token = await getToken();
    if (!token) throw new ApiError(401, 'Sign in to continue.');
    const res = await fetch(`${BASE}/api/account/export`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new ApiError(res.status, 'Export failed. Try again.');
    return res.blob();
  },
};
