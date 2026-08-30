import type { Store } from './store.js';
import type { Conversation, Goal, JournalEntry } from '../types/index.js';

/**
 * In-memory Store used by the test suite. Keeps the same uid-scoped shape as
 * Firestore, so the cross-user isolation tests exercise the real route wiring.
 */
export function createMemoryStore(): Store {
  const journals = new Map<string, Map<string, JournalEntry>>();
  const convos = new Map<string, Map<string, Conversation>>();
  const goals = new Map<string, Map<string, Goal>>();
  let seq = 0;
  const id = () => `id_${++seq}`;

  const bucket = <T>(m: Map<string, Map<string, T>>, uid: string) => {
    let b = m.get(uid);
    if (!b) { b = new Map<string, T>(); m.set(uid, b); }
    return b;
  };

  return {
    async listJournals(uid) {
      return [...bucket(journals, uid).values()]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async getJournal(uid, docId) { return bucket(journals, uid).get(docId) ?? null; },
    async createJournal(uid, entry) {
      const rec = { ...entry, id: id() } as JournalEntry;
      bucket(journals, uid).set(rec.id, rec);
      return rec;
    },
    async updateJournal(uid, docId, patch) {
      const b = bucket(journals, uid);
      const cur = b.get(docId);
      if (!cur) return null;
      const next = { ...cur, ...patch, id: docId, updatedAt: new Date().toISOString() };
      b.set(docId, next);
      return next;
    },
    async deleteJournal(uid, docId) { return bucket(journals, uid).delete(docId); },

    async listConversations(uid) {
      return [...bucket(convos, uid).values()]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async getConversation(uid, docId) { return bucket(convos, uid).get(docId) ?? null; },
    async createConversation(uid, c) {
      const rec = { ...c, id: id() } as Conversation;
      bucket(convos, uid).set(rec.id, rec);
      return rec;
    },
    async updateConversation(uid, docId, patch) {
      const b = bucket(convos, uid);
      const cur = b.get(docId);
      if (!cur) return null;
      const next = { ...cur, ...patch, id: docId, updatedAt: new Date().toISOString() };
      b.set(docId, next);
      return next;
    },
    async deleteConversation(uid, docId) { return bucket(convos, uid).delete(docId); },

    async listGoals(uid) {
      return [...bucket(goals, uid).values()]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async createGoal(uid, g) {
      const rec = { ...g, id: id() } as Goal;
      bucket(goals, uid).set(rec.id, rec);
      return rec;
    },
    async updateGoal(uid, docId, patch) {
      const b = bucket(goals, uid);
      const cur = b.get(docId);
      if (!cur) return null;
      const next = { ...cur, ...patch, id: docId, updatedAt: new Date().toISOString() };
      b.set(docId, next);
      return next;
    },
    async deleteGoal(uid, docId) { return bucket(goals, uid).delete(docId); },

    async touchUser() { /* no-op in tests */ },
  };
}
