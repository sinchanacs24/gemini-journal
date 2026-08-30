import type { Conversation, Goal, JournalEntry } from '../types/index.js';

/**
 * Every method takes the authenticated uid as its first argument and scopes the
 * read or write to that user's subtree. There is no method that can address a
 * document without a uid, so a handler cannot accidentally reach another user's
 * data even if a client sends someone else's document id.
 */
export interface Store {
  listJournals(uid: string): Promise<JournalEntry[]>;
  getJournal(uid: string, id: string): Promise<JournalEntry | null>;
  createJournal(uid: string, entry: Omit<JournalEntry, 'id'>): Promise<JournalEntry>;
  updateJournal(uid: string, id: string, patch: Partial<JournalEntry>): Promise<JournalEntry | null>;
  deleteJournal(uid: string, id: string): Promise<boolean>;

  listConversations(uid: string): Promise<Conversation[]>;
  getConversation(uid: string, id: string): Promise<Conversation | null>;
  createConversation(uid: string, c: Omit<Conversation, 'id'>): Promise<Conversation>;
  updateConversation(uid: string, id: string, patch: Partial<Conversation>): Promise<Conversation | null>;
  deleteConversation(uid: string, id: string): Promise<boolean>;

  listGoals(uid: string): Promise<Goal[]>;
  createGoal(uid: string, g: Omit<Goal, 'id'>): Promise<Goal>;
  updateGoal(uid: string, id: string, patch: Partial<Goal>): Promise<Goal | null>;
  deleteGoal(uid: string, id: string): Promise<boolean>;

  touchUser(uid: string, profile: { email: string | null; name: string | null }): Promise<void>;
}

let current: Store | null = null;

export function setStore(s: Store) { current = s; }

export function getStore(): Store {
  if (!current) throw new Error('Store has not been initialised');
  return current;
}
