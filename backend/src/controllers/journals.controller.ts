import type { NextFunction, Request, Response } from 'express';
import { uidOf } from '../middleware/auth.js';
import { validId } from '../middleware/validate.js';
import { getStore } from '../services/store.js';
import { badRequest, notFound } from '../utils/errors.js';
import type { Category, JournalEntry, Mood } from '../types/index.js';

/**
 * Journal handlers.
 *
 * Every one of these resolves documents through (uid, id), where uid comes from
 * the verified Firebase token. There is no code path that addresses an entry by
 * id alone, so another account's id simply does not resolve.
 */

/** Search and filters run over the caller's own entries; no parameter widens that set. */
export async function listJournals(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    let entries = await getStore().listJournals(uid);

    const q = String(req.query.q ?? '').trim().toLowerCase();
    if (q) {
      entries = entries.filter((e) =>
        e.title.toLowerCase().includes(q)
        || e.summary.toLowerCase().includes(q)
        || (e.themes ?? []).some((t) => t.toLowerCase().includes(q)));
    }

    const category = String(req.query.category ?? '');
    if (category) entries = entries.filter((e) => e.category === category);

    const mood = String(req.query.mood ?? '');
    if (mood) entries = entries.filter((e) => e.mood === mood);

    if (String(req.query.favorite ?? '') === 'true') {
      entries = entries.filter((e) => e.favorite);
    }

    const from = String(req.query.from ?? '');
    if (from) entries = entries.filter((e) => e.createdAt >= from);

    const to = String(req.query.to ?? '');
    if (to) entries = entries.filter((e) => e.createdAt <= to);

    res.json({ entries });
  } catch (err) { next(err); }
}

export async function getJournal(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    if (!validId(req.params.id)) throw badRequest('Invalid entry id.');
    const entry = await getStore().getJournal(uid, req.params.id);
    if (!entry) throw notFound('That entry does not exist.');
    res.json({ entry });
  } catch (err) { next(err); }
}

export async function createJournal(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    const now = new Date().toISOString();
    const body = req.body as Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>;

    const entry = await getStore().createJournal(uid, {
      ...body,
      mood: body.mood as Mood,
      category: body.category as Category,
      createdAt: now,
      updatedAt: now,
    });

    // Link the source conversation both ways so the entry can show its transcript.
    if (entry.conversationId && validId(entry.conversationId)) {
      await getStore().updateConversation(uid, entry.conversationId, { journalEntryId: entry.id });
    }
    res.status(201).json({ entry });
  } catch (err) { next(err); }
}

export async function updateJournal(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    if (!validId(req.params.id)) throw badRequest('Invalid entry id.');
    const entry = await getStore().updateJournal(uid, req.params.id, req.body);
    if (!entry) throw notFound('That entry does not exist.');
    res.json({ entry });
  } catch (err) { next(err); }
}

export async function deleteJournal(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    if (!validId(req.params.id)) throw badRequest('Invalid entry id.');
    const removed = await getStore().deleteJournal(uid, req.params.id);
    if (!removed) throw notFound('That entry does not exist.');
    res.status(204).end();
  } catch (err) { next(err); }
}
