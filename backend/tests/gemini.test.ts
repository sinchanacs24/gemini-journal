import { describe, expect, it } from 'vitest';
import { validateDraft } from '../src/services/gemini.js';

/**
 * Gemini's JSON is never trusted as-is. Anything missing, wrongly typed, or out
 * of the allowed set is replaced with a safe default before it can be stored.
 */
describe('summary validation', () => {
  it('accepts a well-formed draft', () => {
    const d = validateDraft({
      title: 'A clear title', summary: 'Two sentences.',
      keyThoughts: ['one'], decisions: [], actionItems: ['do the thing'],
      themes: ['Clarity'], mood: 'good', category: 'reflection',
    });
    expect(d.title).toBe('A clear title');
    expect(d.themes).toEqual(['clarity']);
  });

  it('replaces an out-of-range mood or category', () => {
    const d = validateDraft({ title: 't', mood: 'ecstatic', category: 'finance' });
    expect(d.mood).toBe('neutral');
    expect(d.category).toBe('reflection');
  });

  it('survives null, a string, or nonsense', () => {
    for (const bad of [null, undefined, 'a string', 42, []]) {
      const d = validateDraft(bad);
      expect(d.title).toBe('Untitled entry');
      expect(Array.isArray(d.keyThoughts)).toBe(true);
    }
  });

  it('drops non-string list members and caps list length', () => {
    const d = validateDraft({ title: 't', keyThoughts: ['ok', 5, null, { a: 1 }, 'also ok'] });
    expect(d.keyThoughts).toEqual(['ok', 'also ok']);

    const many = validateDraft({ title: 't', themes: Array.from({ length: 40 }, (_, i) => `t${i}`) });
    expect(many.themes.length).toBeLessThanOrEqual(5);
  });

  it('truncates an over-long title', () => {
    expect(validateDraft({ title: 'x'.repeat(500) }).title.length).toBeLessThanOrEqual(70);
  });
});
