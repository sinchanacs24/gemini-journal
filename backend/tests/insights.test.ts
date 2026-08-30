import { describe, expect, it } from 'vitest';
import { buildDigest, computeInsights } from '../src/services/insights.js';
import type { Conversation, JournalEntry } from '../src/types/index.js';

const day = (offset: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString();
};

const entry = (over: Partial<JournalEntry>): JournalEntry => ({
  id: Math.random().toString(36).slice(2),
  title: 'Entry', summary: 'A few words about the day.',
  keyThoughts: [], decisions: [], actionItems: [], themes: [],
  mood: 'neutral', category: 'reflection', favorite: false,
  conversationId: null, createdAt: day(0), updatedAt: day(0),
  ...over,
});

describe('insights', () => {
  it('returns zeros for a new account', () => {
    const i = computeInsights([], []);
    expect(i.stats.totalJournals).toBe(0);
    expect(i.stats.currentStreak).toBe(0);
    expect(i.themes).toHaveLength(0);
    expect(i.moodSeries).toHaveLength(0);
  });

  it('counts a consecutive-day streak', () => {
    const entries = [entry({ createdAt: day(0) }), entry({ createdAt: day(1) }), entry({ createdAt: day(2) })];
    expect(computeInsights(entries, []).stats.currentStreak).toBe(3);
  });

  it('breaks the streak on a missed day', () => {
    const entries = [entry({ createdAt: day(0) }), entry({ createdAt: day(3) })];
    expect(computeInsights(entries, []).stats.currentStreak).toBe(1);
  });

  it('ranks recurring themes and flags repeated ones', () => {
    const entries = [
      entry({ themes: ['decisions', 'focus'] }),
      entry({ themes: ['decisions'] }),
      entry({ themes: ['sleep'] }),
    ];
    const i = computeInsights(entries, []);
    expect(i.themes[0]!.theme).toBe('decisions');
    expect(i.themes[0]!.count).toBe(2);
    expect(i.repeatedTopics.map((t) => t.theme)).toEqual(['decisions']);
  });

  it('tracks completed action items', () => {
    const entries = [entry({
      actionItems: [{ text: 'Write it down', done: true }, { text: 'Decide the model', done: false }],
    })];
    const i = computeInsights(entries, []);
    expect(i.actionItems.total).toBe(2);
    expect(i.actionItems.done).toBe(1);
    expect(i.actionItems.open).toEqual(['Decide the model']);
  });

  it('honours the range window', () => {
    const entries = [entry({ createdAt: day(2), themes: ['recent'] }), entry({ createdAt: day(60), themes: ['old'] })];
    expect(computeInsights(entries, [], 7).themes.map((t) => t.theme)).toEqual(['recent']);
    expect(computeInsights(entries, [], 90).themes).toHaveLength(2);
  });

  it('counts conversations', () => {
    const convos = [{ id: 'c1', title: 't', messages: [], messageCount: 0,
      journalEntryId: null, createdAt: day(0), updatedAt: day(0) }] as Conversation[];
    expect(computeInsights([], convos).stats.totalConversations).toBe(1);
  });

  it('builds a digest of counts, not raw entry text', () => {
    const entries = [entry({ themes: ['decisions'], summary: 'SECRET PRIVATE SENTENCE' })];
    const digest = buildDigest(computeInsights(entries, []));
    expect(digest).toContain('decisions');
    expect(digest).not.toContain('SECRET PRIVATE SENTENCE');
  });
});
