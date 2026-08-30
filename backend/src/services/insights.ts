import type { Conversation, JournalEntry, Mood } from '../types/index.js';

export interface Stats {
  totalJournals: number;
  totalConversations: number;
  currentStreak: number;
  longestStreak: number;
  entriesThisWeek: number;
  entriesThisMonth: number;
  weeklyGoal: number;
}

export interface Insights {
  stats: Stats;
  themes: { theme: string; count: number; share: number }[];
  categories: { category: string; count: number; share: number }[];
  moodSeries: { date: string; score: number; mood: Mood }[];
  repeatedTopics: { theme: string; count: number; lastSeen: string }[];
  actionItems: { total: number; done: number; open: string[] };
  consistency: { date: string; count: number }[];
  reflectionPatterns: { averageWords: number; commonHour: number | null; entriesWithDecisions: number };
}

const MOOD_SCORE: Record<Mood, number> = {
  great: 5, good: 4, neutral: 3, mixed: 3, low: 2, stressed: 1,
};

const dayKey = (iso: string) => iso.slice(0, 10);

function streaks(dates: Set<string>): { current: number; longest: number } {
  if (dates.size === 0) return { current: 0, longest: 0 };
  const sorted = [...dates].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00Z`).getTime();
    const cur = new Date(`${sorted[i]}T00:00:00Z`).getTime();
    run = cur - prev === 86_400_000 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }
  // Current streak counts back from today, tolerating "wrote yesterday, not yet today".
  let current = 0;
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);
  if (!dates.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!dates.has(cursor.toISOString().slice(0, 10))) return { current: 0, longest };
  }
  while (dates.has(cursor.toISOString().slice(0, 10))) {
    current += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return { current, longest };
}

/**
 * Everything here is computed from the caller's own entries. No cross-user
 * aggregation exists anywhere in this service, and nothing is hardcoded — a new
 * account produces zeros and empty arrays, which the UI renders as empty states.
 */
export function computeInsights(
  entries: JournalEntry[],
  conversations: Conversation[],
  days = 30,
): Insights {
  const since = Date.now() - days * 86_400_000;
  const inRange = entries.filter((e) => new Date(e.createdAt).getTime() >= since);

  const themeCounts = new Map<string, { count: number; lastSeen: string }>();
  for (const e of inRange) {
    for (const t of e.themes ?? []) {
      const prev = themeCounts.get(t);
      themeCounts.set(t, {
        count: (prev?.count ?? 0) + 1,
        lastSeen: !prev || e.createdAt > prev.lastSeen ? e.createdAt : prev.lastSeen,
      });
    }
  }
  const themeTotal = [...themeCounts.values()].reduce((n, v) => n + v.count, 0);
  const themes = [...themeCounts.entries()]
    .map(([theme, v]) => ({
      theme,
      count: v.count,
      share: themeTotal ? Math.round((v.count / themeTotal) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const catCounts = new Map<string, number>();
  for (const e of inRange) catCounts.set(e.category, (catCounts.get(e.category) ?? 0) + 1);
  const categories = [...catCounts.entries()]
    .map(([category, count]) => ({
      category,
      count,
      share: inRange.length ? Math.round((count / inRange.length) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const byDay = new Map<string, { total: number; n: number; mood: Mood }>();
  for (const e of inRange) {
    const k = dayKey(e.createdAt);
    const prev = byDay.get(k) ?? { total: 0, n: 0, mood: e.mood };
    byDay.set(k, { total: prev.total + MOOD_SCORE[e.mood], n: prev.n + 1, mood: e.mood });
  }
  const moodSeries = [...byDay.entries()]
    .map(([date, v]) => ({ date, score: Math.round((v.total / v.n) * 10) / 10, mood: v.mood }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const allActions = entries.flatMap((e) => e.actionItems ?? []);
  const consistencyMap = new Map<string, number>();
  for (const e of inRange) {
    const k = dayKey(e.createdAt);
    consistencyMap.set(k, (consistencyMap.get(k) ?? 0) + 1);
  }

  const hours = new Map<number, number>();
  for (const e of entries) {
    const h = new Date(e.createdAt).getHours();
    hours.set(h, (hours.get(h) ?? 0) + 1);
  }
  const commonHour = hours.size
    ? [...hours.entries()].sort((a, b) => b[1] - a[1])[0]![0]
    : null;

  const words = entries.map((e) => (e.summary ?? '').split(/\s+/).filter(Boolean).length);
  const weekAgo = Date.now() - 7 * 86_400_000;
  const monthAgo = Date.now() - 30 * 86_400_000;
  const { current, longest } = streaks(new Set(entries.map((e) => dayKey(e.createdAt))));

  return {
    stats: {
      totalJournals: entries.length,
      totalConversations: conversations.length,
      currentStreak: current,
      longestStreak: longest,
      entriesThisWeek: entries.filter((e) => new Date(e.createdAt).getTime() >= weekAgo).length,
      entriesThisMonth: entries.filter((e) => new Date(e.createdAt).getTime() >= monthAgo).length,
      weeklyGoal: 5,
    },
    themes,
    categories,
    moodSeries,
    repeatedTopics: [...themeCounts.entries()]
      .filter(([, v]) => v.count > 1)
      .map(([theme, v]) => ({ theme, count: v.count, lastSeen: v.lastSeen }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    actionItems: {
      total: allActions.length,
      done: allActions.filter((a) => a.done).length,
      open: allActions.filter((a) => !a.done).map((a) => a.text).slice(0, 8),
    },
    consistency: [...consistencyMap.entries()]
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    reflectionPatterns: {
      averageWords: words.length
        ? Math.round(words.reduce((a, b) => a + b, 0) / words.length) : 0,
      commonHour,
      entriesWithDecisions: entries.filter((e) => (e.decisions ?? []).length > 0).length,
    },
  };
}

/**
 * Compact digest handed to Gemini for the personal reflection. Only themes,
 * counts, moods and open actions go over the wire — not full entry text.
 */
export function buildDigest(insights: Insights): string {
  const lines = [
    `Entries: ${insights.stats.totalJournals}, current streak ${insights.stats.currentStreak} days.`,
    `Themes: ${insights.themes.map((t) => `${t.theme} (${t.count})`).join(', ') || 'none yet'}.`,
    `Recent moods: ${insights.moodSeries.slice(-10).map((m) => m.mood).join(', ') || 'none yet'}.`,
    `Open action items: ${insights.actionItems.open.join('; ') || 'none'}.`,
    `Completed ${insights.actionItems.done} of ${insights.actionItems.total} action items.`,
  ];
  return lines.join('\n');
}
