import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { JournalCard } from '../components/JournalCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { CATEGORIES, MOODS, MOOD_LABEL } from '../types';
import { titleCase } from '../utils/format';
export function Entries() {
    const [params, setParams] = useSearchParams();
    const q = params.get('q') ?? '';
    const category = params.get('category') ?? '';
    const mood = params.get('mood') ?? '';
    const favorite = params.get('favorite') === 'true';
    const from = params.get('from') ?? '';
    const [entries, setEntries] = useState(null);
    const state = useAsync(async () => {
        const { entries: rows } = await api.listJournals({ q, category, mood, favorite, from });
        setEntries(rows);
        return rows;
    }, [q, category, mood, favorite, from]);
    const update = (key, value) => {
        const next = new URLSearchParams(params);
        if (value)
            next.set(key, value);
        else
            next.delete(key);
        setParams(next, { replace: true });
    };
    const toggleFavorite = async (entry) => {
        // Optimistic flip; reverted if the request fails.
        setEntries((rows) => rows?.map((e) => (e.id === entry.id ? { ...e, favorite: !e.favorite } : e)) ?? rows);
        try {
            await api.updateJournal(entry.id, { favorite: !entry.favorite });
        }
        catch {
            setEntries((rows) => rows?.map((e) => (e.id === entry.id ? { ...e, favorite: entry.favorite } : e)) ?? rows);
        }
    };
    const filtered = entries ?? state.data;
    const hasFilters = Boolean(q || category || mood || favorite || from);
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "page-head", children: [_jsxs("div", { children: [_jsx("h1", { children: "My entries" }), _jsx("p", { children: "Everything you have written, searchable by title, summary and theme." })] }), _jsx(Link, { className: "btn", to: "/new", children: "New journal" })] }), _jsxs("div", { className: "filters panel", children: [_jsx("label", { className: "sr-only", htmlFor: "q", children: "Search entries" }), _jsx("input", { id: "q", type: "search", value: q, placeholder: "Search title, summary or theme", onChange: (e) => update('q', e.target.value) }), _jsxs("select", { value: category, onChange: (e) => update('category', e.target.value), "aria-label": "Filter by category", children: [_jsx("option", { value: "", children: "All categories" }), CATEGORIES.map((c) => _jsx("option", { value: c, children: titleCase(c) }, c))] }), _jsxs("select", { value: mood, onChange: (e) => update('mood', e.target.value), "aria-label": "Filter by mood", children: [_jsx("option", { value: "", children: "Any mood" }), MOODS.map((m) => _jsx("option", { value: m, children: MOOD_LABEL[m] }, m))] }), _jsxs("label", { className: "check", children: [_jsx("input", { type: "checkbox", checked: favorite, onChange: (e) => update('favorite', e.target.checked ? 'true' : '') }), "Favourites"] }), _jsx("label", { className: "sr-only", htmlFor: "from", children: "Written since" }), _jsx("input", { id: "from", type: "date", value: from.slice(0, 10), onChange: (e) => update('from', e.target.value ? `${e.target.value}T00:00:00.000Z` : '') }), hasFilters && (_jsx("button", { type: "button", className: "btn btn--ghost", onClick: () => setParams({}, { replace: true }), children: "Clear" }))] }), state.error && _jsx(ErrorNote, { message: state.error, onRetry: state.reload }), state.loading && (_jsx("div", { className: "cards", children: Array.from({ length: 6 }, (_, i) => _jsx(CardSkeleton, {}, i)) })), !state.loading && filtered && filtered.length === 0 && (hasFilters
                ? (_jsx(EmptyState, { kind: "results", title: "Nothing matched your search.", body: "Try a shorter phrase, or clear the filters to see everything.", action: _jsx("button", { type: "button", className: "btn", onClick: () => setParams({}, { replace: true }), children: "Clear filters" }) }))
                : (_jsx(EmptyState, { kind: "entries", title: "Your story starts here.", body: "Talk something through with Gemini and save it as your first entry.", action: _jsx(Link, { className: "btn", to: "/new", children: "Start journaling" }) }))), !state.loading && filtered && filtered.length > 0 && (_jsx("div", { className: "cards", children: filtered.map((entry) => (_jsx(JournalCard, { entry: entry, onToggleFavorite: toggleFavorite }, entry.id))) }))] }));
}
