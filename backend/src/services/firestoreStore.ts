import { db } from '../config/firebase.js';
import type { Store } from './store.js';
import type { Conversation, Goal, JournalEntry } from '../types/index.js';

/**
 * Firestore layout:
 *   users/{uid}
 *   users/{uid}/journalEntries/{entryId}
 *   users/{uid}/conversations/{conversationId}
 *   users/{uid}/goals/{goalId}
 *
 * Documents live *under* the owner, so ownership is structural: there is no
 * top-level collection where one user's document could be fetched by id.
 */
const user = (uid: string) => db().collection('users').doc(uid);
const col = (uid: string, name: string) => user(uid).collection(name);

function withId<T>(d: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot): T {
  return { id: d.id, ...(d.data() as object) } as T;
}

export function createFirestoreStore(): Store {
  return {
    async listJournals(uid) {
      const snap = await col(uid, 'journalEntries').orderBy('createdAt', 'desc').limit(500).get();
      return snap.docs.map((d) => withId<JournalEntry>(d));
    },
    async getJournal(uid, id) {
      const d = await col(uid, 'journalEntries').doc(id).get();
      return d.exists ? withId<JournalEntry>(d) : null;
    },
    async createJournal(uid, entry) {
      const ref = await col(uid, 'journalEntries').add(entry);
      return { id: ref.id, ...entry };
    },
    async updateJournal(uid, id, patch) {
      const ref = col(uid, 'journalEntries').doc(id);
      if (!(await ref.get()).exists) return null;
      await ref.update({ ...patch, updatedAt: new Date().toISOString() });
      const d = await ref.get();
      return withId<JournalEntry>(d);
    },
    async deleteJournal(uid, id) {
      const ref = col(uid, 'journalEntries').doc(id);
      if (!(await ref.get()).exists) return false;
      await ref.delete();
      return true;
    },

    async listConversations(uid) {
      const snap = await col(uid, 'conversations').orderBy('updatedAt', 'desc').limit(200).get();
      return snap.docs.map((d) => withId<Conversation>(d));
    },
    async getConversation(uid, id) {
      const d = await col(uid, 'conversations').doc(id).get();
      return d.exists ? withId<Conversation>(d) : null;
    },
    async createConversation(uid, c) {
      const ref = await col(uid, 'conversations').add(c);
      return { id: ref.id, ...c };
    },
    async updateConversation(uid, id, patch) {
      const ref = col(uid, 'conversations').doc(id);
      if (!(await ref.get()).exists) return null;
      await ref.update({ ...patch, updatedAt: new Date().toISOString() });
      return withId<Conversation>(await ref.get());
    },
    async deleteConversation(uid, id) {
      const ref = col(uid, 'conversations').doc(id);
      if (!(await ref.get()).exists) return false;
      await ref.delete();
      return true;
    },

    async listGoals(uid) {
      const snap = await col(uid, 'goals').orderBy('createdAt', 'desc').limit(200).get();
      return snap.docs.map((d) => withId<Goal>(d));
    },
    async createGoal(uid, g) {
      const ref = await col(uid, 'goals').add(g);
      return { id: ref.id, ...g };
    },
    async updateGoal(uid, id, patch) {
      const ref = col(uid, 'goals').doc(id);
      if (!(await ref.get()).exists) return null;
      await ref.update({ ...patch, updatedAt: new Date().toISOString() });
      return withId<Goal>(await ref.get());
    },
    async deleteGoal(uid, id) {
      const ref = col(uid, 'goals').doc(id);
      if (!(await ref.get()).exists) return false;
      await ref.delete();
      return true;
    },

    async touchUser(uid, profile) {
      await user(uid).set(
        { ...profile, uid, lastSeenAt: new Date().toISOString() },
        { merge: true },
      );
    },
  };
}
