import type { NextFunction, Request, Response } from 'express';
import { uidOf } from '../middleware/auth.js';
import { getStore } from '../services/store.js';
import { buildDigest, computeInsights } from '../services/insights.js';
import { generateReflection } from '../services/gemini.js';

const rangeOf = (v: unknown) => {
  const n = Number(v);
  return [7, 30, 90].includes(n) ? n : 30;
};

/** Loads the caller's own entries and conversations. Nothing else is in scope. */
async function ownData(req: Request) {
  const uid = uidOf(req);
  const store = getStore();
  const [entries, conversations] = await Promise.all([
    store.listJournals(uid), store.listConversations(uid),
  ]);
  return { entries, conversations };
}

/** Dashboard statistics. Cheap — no Gemini call. */
export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    const { entries, conversations } = await ownData(req);
    res.json({ stats: computeInsights(entries, conversations).stats });
  } catch (err) { next(err); }
}

export async function getInsights(req: Request, res: Response, next: NextFunction) {
  try {
    const { entries, conversations } = await ownData(req);
    res.json({ insights: computeInsights(entries, conversations, rangeOf(req.query.days)) });
  } catch (err) { next(err); }
}

/**
 * The personal reflection. Generated from a digest of the caller's own entries
 * — themes, counts, moods, open actions — not raw entry text. On demand rather
 * than on every page load, because it costs a Gemini call.
 */
export async function getReflection(req: Request, res: Response, next: NextFunction) {
  try {
    const { entries, conversations } = await ownData(req);

    if (entries.length < 3) {
      res.json({
        reflection: null,
        reason: 'Write a few more entries and Gemini will start finding patterns.',
      });
      return;
    }

    const insights = computeInsights(entries, conversations, rangeOf(req.query.days));
    res.json({ reflection: await generateReflection(buildDigest(insights)) });
  } catch (err) { next(err); }
}
