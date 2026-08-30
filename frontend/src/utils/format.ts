import type { JournalEntry } from '../types';

export const fullDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    weekday: 'long', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export const timeOnly = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export function relativeDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return shortDate(iso);
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export const readingTime = (entry: JournalEntry) => {
  const words = `${entry.summary} ${entry.keyThoughts.join(' ')}`.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

export const dayKey = (iso: string) => iso.slice(0, 10);

export const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
