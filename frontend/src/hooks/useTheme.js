import { useCallback, useEffect, useState } from 'react';
const KEY = 'gj-theme';
/**
 * Theme preference. Stored in localStorage — a display preference, never
 * anything from a journal entry.
 */
export function useTheme() {
    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined')
            return 'dark';
        const saved = window.localStorage.getItem(KEY);
        return saved === 'light' || saved === 'dark' ? saved : 'dark';
    });
    useEffect(() => {
        document.documentElement.classList.toggle('theme-light', theme === 'light');
        document.documentElement.classList.toggle('theme-dark', theme === 'dark');
        try {
            window.localStorage.setItem(KEY, theme);
        }
        catch { /* private mode */ }
    }, [theme]);
    const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
    return { theme, toggle };
}
