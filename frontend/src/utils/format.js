export const fullDate = (iso) => new Date(iso).toLocaleString(undefined, {
    weekday: 'long', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
});
export const shortDate = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
export const timeOnly = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
export function relativeDate(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const days = Math.floor(diff / 86_400_000);
    if (days === 0)
        return 'Today';
    if (days === 1)
        return 'Yesterday';
    if (days < 7)
        return `${days} days ago`;
    return shortDate(iso);
}
export function greeting() {
    const h = new Date().getHours();
    if (h < 12)
        return 'Good morning';
    if (h < 18)
        return 'Good afternoon';
    return 'Good evening';
}
export const readingTime = (entry) => {
    const words = `${entry.summary} ${entry.keyThoughts.join(' ')}`.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
};
export const dayKey = (iso) => iso.slice(0, 10);
export const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);
