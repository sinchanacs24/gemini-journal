/**
 * Visual asset registry. Every file is generated vector artwork stored in this
 * repository — nothing loads from an external host, so no image can break or
 * disappear. Vite fingerprints these imports at build time.
 *
 * Re-run `npm run assets` at the repo root to regenerate the artwork.
 */
import heroDashboard from './hero-dashboard.svg';
import hero800 from './raster/hero-dashboard-800w.webp';
import hero1200 from './raster/hero-dashboard-1200w.webp';
import hero1600 from './raster/hero-dashboard-1600w.webp';

import loginHero from './login-hero.svg';
import login640 from './raster/login-hero-640w.webp';
import login900 from './raster/login-hero-900w.webp';
import login1200 from './raster/login-hero-1200w.webp';
import loginWide from './login-hero-wide.svg';
import loginWide960 from './raster/login-hero-wide-960w.webp';
import loginWide1440 from './raster/login-hero-wide-1440w.webp';
import loginWide1920 from './raster/login-hero-wide-1920w.webp';

import coverGoals from './cover-goals-mountain.svg';
import coverReflection from './cover-reflection-starry.svg';
import coverPersonal from './cover-personal-forest.svg';
import coverNight from './cover-moonlit-lake.svg';
import coverGratitude from './cover-sunrise.svg';
import coverIdeas from './cover-ideas-abstract.svg';
import coverCareer from './cover-career-growth.svg';
import coverProductivity from './cover-productivity-workspace.svg';

import emptyEntries from './empty-no-entries.svg';
import emptyConversations from './empty-no-conversations.svg';
import emptyInsights from './empty-no-insights.svg';
import emptyResults from './empty-no-results.svg';

import aiMark from './ai-mark.svg';
import aiOrb from './ai-orb.svg';
import aiWave from './ai-wave.svg';
import privacyShield from './privacy-shield.svg';

import type { Category, JournalEntry } from '../types';

export interface Art {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
}

export const backgrounds = {
  dashboardHero: {
    src: heroDashboard,
    srcSet: `${hero800} 800w, ${hero1200} 1200w, ${hero1600} 1600w`,
    sizes: '(max-width: 900px) 100vw, 1280px',
    alt: 'Sunrise over a still lake ringed by violet mountains',
  } satisfies Art,
  loginTall: {
    src: loginHero,
    srcSet: `${login640} 640w, ${login900} 900w, ${login1200} 1200w`,
    sizes: '(max-width: 900px) 100vw, 52vw',
    alt: 'Dusk over a mirrored lake beneath a star-filled sky',
  } satisfies Art,
  loginWide: {
    src: loginWide,
    srcSet: `${loginWide960} 960w, ${loginWide1440} 1440w, ${loginWide1920} 1920w`,
    sizes: '100vw',
    alt: 'Dusk over a mirrored lake beneath a star-filled sky',
  } satisfies Art,
};

/** One artwork per journal category, so different themes never share a picture. */
export const covers: Record<Category, Art> = {
  goals: { src: coverGoals, alt: 'A snow-capped peak above a lit valley' },
  reflection: { src: coverReflection, alt: 'A person sitting alone under the Milky Way' },
  personal: { src: coverPersonal, alt: 'A forest path opening onto warm light' },
  night: { src: coverNight, alt: 'A full moon over a calm lake' },
  gratitude: { src: coverGratitude, alt: 'Sunrise breaking over distant hills' },
  ideas: { src: coverIdeas, alt: 'A glowing orb circled by orbit rings' },
  career: { src: coverCareer, alt: 'Rising columns tracing an upward path' },
  productivity: { src: coverProductivity, alt: 'A lamp-lit desk at night' },
};

export const marks = {
  aiMark, aiOrb, aiWave, privacyShield,
};

export const emptyArt = {
  entries: { src: emptyEntries, alt: 'An open journal waiting for its first page' },
  conversations: { src: emptyConversations, alt: 'Two speech bubbles' },
  insights: { src: emptyInsights, alt: 'A ring chart with a rising line' },
  results: { src: emptyResults, alt: 'A magnifying glass over empty space' },
  goals: { src: coverGoals, alt: 'A snow-capped peak above a lit valley' },
};

const KEYWORDS: [RegExp, Category][] = [
  [/(career|job|work|interview|promotion|manager|resume)/i, 'career'],
  [/(goal|target|milestone|habit|streak|progress|plan)/i, 'goals'],
  [/(idea|brainstorm|creative|concept|design|invent)/i, 'ideas'],
  [/(productiv|focus|deep work|procrastinat|routine|task|study)/i, 'productivity'],
  [/(grateful|gratitude|morning|hope|fresh start)/i, 'gratitude'],
  [/(night|sleep|insomnia|late|dream|midnight)/i, 'night'],
  [/(reflect|clarity|mindful|meditat|question|doubt)/i, 'reflection'],
];

/**
 * Gemini assigns a category when it summarises, so covers usually come straight
 * from the entry. The keyword pass and hash are fallbacks for entries written or
 * edited by hand, and the hash keeps two untagged entries from looking alike.
 */
export function coverFor(entry: Pick<JournalEntry, 'id' | 'category' | 'title' | 'themes'>): Art {
  if (entry.category && covers[entry.category]) return covers[entry.category];

  const hay = `${entry.title} ${(entry.themes ?? []).join(' ')}`;
  for (const [re, key] of KEYWORDS) if (re.test(hay)) return covers[key];

  const keys = Object.keys(covers) as Category[];
  let hash = 0;
  for (const ch of entry.id ?? entry.title ?? '') hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return covers[keys[hash % keys.length] as Category];
}
