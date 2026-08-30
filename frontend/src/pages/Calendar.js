import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { dayKey, shortDate, titleCase } from '../utils/format';
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function Calendar() {
    const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
    const [selected, setSelected] = useState(null);
    const state = useAsync(() => api.listJournals().then((r) => r.entries), []);
    const entries = state.data ?? [];
    const byDay = useMemo(() => {
        const map = new Map();
        for (const e of entries) {
            const k = dayKey(e.createdAt);
            map.set(k, [...(map.get(k) ?? []), e]);
        }
        return map;
    }, [entries]);
    const cells = useMemo(() => {
        const year = cursor.getFullYear();
        const month = cursor.getMonth();
        const first = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        // Monday-first offset.
        const lead = (first.getDay() + 6) % 7;
        return [
            ...Array.from({ length: lead }, () => null),
            ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
        ];
    }, [cursor]);
    const shift = (delta) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1));
    const selectedEntries = selected ? byDay.get(selected) ?? [] : [];
    const monthLabel = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "page-head", children: [_jsxs("div", { children: [_jsx("h1", { children: "Calendar" }), _jsx("p", { children: "Where your writing landed. Pick a day to read what you wrote." })] }), _jsxs("div", { className: "range", role: "group", "aria-label": "Change month", children: [_jsx("button", { type: "button", onClick: () => shift(-1), "aria-label": "Previous month", children: _jsx(Icon, { name: "back", size: 16 }) }), _jsx("span", { className: "range__label", "aria-live": "polite", children: monthLabel }), _jsx("button", { type: "button", onClick: () => shift(1), "aria-label": "Next month", children: _jsx("span", { style: { transform: 'rotate(180deg)', display: 'inline-flex' }, children: _jsx(Icon, { name: "back", size: 16 }) }) })] })] }), state.error && _jsx(ErrorNote, { message: state.error, onRetry: state.reload }), state.loading && _jsx(LoadingBlock, { label: "Loading your calendar" }), !state.loading && entries.length === 0 && (_jsx(EmptyState, { kind: "entries", title: "Nothing on the calendar yet.", body: "Once you save entries, the days you wrote will light up here.", action: _jsx(Link, { className: "btn", to: "/new", children: "Write an entry" }) })), !state.loading && entries.length > 0 && (_jsxs("div", { className: "calendar-wrap", children: [_jsxs("div", { className: "panel", children: [_jsx("div", { className: "cal-head", children: WEEKDAYS.map((d) => _jsx("span", { children: d }, d)) }), _jsx("div", { className: "cal-grid", children: cells.map((date, i) => {
                                    if (!date)
                                        return _jsx("span", { className: "cal-cell is-empty" }, `pad-${i}`);
                                    const key = date.toISOString().slice(0, 10);
                                    const count = byDay.get(key)?.length ?? 0;
                                    const isToday = key === new Date().toISOString().slice(0, 10);
                                    return (_jsxs("button", { type: "button", className: `cal-cell ${count ? 'has-entries' : ''} ${selected === key ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`, onClick: () => setSelected(key), "aria-label": `${shortDate(date.toISOString())}, ${count} entr${count === 1 ? 'y' : 'ies'}`, "aria-pressed": selected === key, children: [_jsx("span", { children: date.getDate() }), count > 0 && _jsx("i", { "aria-hidden": "true", children: count })] }, key));
                                }) })] }), _jsxs("aside", { className: "panel", children: [_jsx("h2", { className: "sec", children: selected ? shortDate(`${selected}T00:00:00`) : 'Pick a day' }), !selected && _jsx("p", { className: "muted", children: "Days with a marker have entries." }), selected && selectedEntries.length === 0 && (_jsx("p", { className: "muted", children: "Nothing written on this day." })), _jsx("ul", { className: "rows rows--compact", children: selectedEntries.map((e) => (_jsx("li", { children: _jsxs(Link, { to: `/entries/${e.id}`, children: [_jsx("b", { children: e.title }), _jsx("small", { children: titleCase(e.category) })] }) }, e.id))) })] })] }))] }));
}
