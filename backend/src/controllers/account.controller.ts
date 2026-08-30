import type { NextFunction, Request, Response } from 'express';
import { uidOf } from '../middleware/auth.js';
import { getStore } from '../services/store.js';

export function getMe(req: Request, res: Response) {
  res.json({ user: req.user });
}

/**
 * Export. Scoped to the caller's uid exactly like every other read, so it can
 * only ever produce the requester's own data.
 */
export async function exportData(req: Request, res: Response, next: NextFunction) {
  try {
    const uid = uidOf(req);
    const store = getStore();
    const [entries, conversations, goals] = await Promise.all([
      store.listJournals(uid), store.listConversations(uid), store.listGoals(uid),
    ]);

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="gemini-journal-export.json"');
    res.json({
      exportedAt: new Date().toISOString(),
      profile: { uid, email: req.user?.email ?? null, name: req.user?.name ?? null },
      journalEntries: entries,
      conversations,
      goals,
    });
  } catch (err) { next(err); }
}
