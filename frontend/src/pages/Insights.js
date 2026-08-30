import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { BarList, ConsistencyGrid, MoodLine, ThemeRing } from '../components/Charts';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { marks } from '../assets';
import { titleCase } from '../utils/format';
/**
 * Personal Growth Insights. Everything here is derived from the signed-in
 * person's own entries, and the reflection is generated on request rather than
 * on every visit, because it costs a Gemini call.
 */
export function Insights() {
    const [days, setDays] = useState(30);
    const [reflection, setReflection] = useState(null);
    const [reflectionNote, setReflectionNote] = useState(null);
    const [thinking, setThinking] = useState(false);
    const [error, setError] = useState(null);
    const state = useAsync(() => api.insights(days).then((r) => r.insights), [days]);
    const reflect = async () => {
        setThinking(true);
        setError(null);
        setReflectionNote(null);
        try {
            const res = await api.reflection(days);
            setReflection(res.reflection);
            if (!res.reflection)
                setReflectionNote(res.reason ?? null);
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setThinking(false);
        }
    };
    const i = state.data;
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "page-head", children: [_jsxs("div", { children: [_jsx("h1", { children: "Personal growth insights" }), _jsx("p", { children: "Patterns across your own entries. Nothing here is compared with anyone else." })] }), _jsx("div", { className: "range", role: "group", "aria-label": "Time range", children: [7, 30, 90].map((d) => (_jsxs("button", { type: "button", "aria-pressed": days === d, onClick: () => setDays(d), children: [d, " days"] }, d))) })] }), state.error && _jsx(ErrorNote, { message: state.error, onRetry: state.reload }), state.loading && _jsx(LoadingBlock, { label: "Working out your patterns" }), i && i.stats.totalJournals === 0 && (_jsx(EmptyState, { kind: "insights", title: "Keep journaling and Gemini will discover patterns over time.", body: "Insights appear once you have written a few entries.", action: _jsx(Link, { className: "btn", to: "/new", children: "Write an entry" }) })), i && i.stats.totalJournals > 0 && (_jsxs("div", { className: "insights", children: [_jsxs("div", { className: "kpis", children: [_jsx(Kpi, { value: i.stats.totalJournals, label: "Entries" }), _jsx(Kpi, { value: i.stats.currentStreak, label: "Day streak", note: `Longest ${i.stats.longestStreak}` }), _jsx(Kpi, { value: i.reflectionPatterns.averageWords, label: "Words per entry" }), _jsx(Kpi, { value: `${i.actionItems.done}/${i.actionItems.total}`, label: "Action items done" })] }), _jsxs("section", { className: "panel col-5", children: [_jsxs("h2", { className: "sec", children: [_jsx("img", { src: marks.aiMark, alt: "", width: 18, height: 18 }), "Recurring themes"] }), i.themes.length
                                ? _jsx(ThemeRing, { data: i.themes, total: i.stats.totalJournals })
                                : _jsx("p", { className: "muted", children: "Themes appear once Gemini has tagged a few entries." })] }), _jsxs("section", { className: "panel col-7", children: [_jsxs("h2", { className: "sec", children: ["Mood over ", days, " days"] }), i.moodSeries.length > 1
                                ? _jsx(MoodLine, { series: i.moodSeries })
                                : _jsx("p", { className: "muted", children: "Two or more entries in this range are needed to draw a trend." })] }), _jsxs("section", { className: "panel col-6", children: [_jsx("h2", { className: "sec", children: "Repeated topics" }), i.repeatedTopics.length
                                ? (_jsx(BarList, { rows: i.repeatedTopics.map((t) => ({
                                        label: t.theme,
                                        value: t.count,
                                        max: i.repeatedTopics[0]?.count ?? 1,
                                    })) }))
                                : _jsx("p", { className: "muted", children: "Nothing has come up more than once yet." })] }), _jsxs("section", { className: "panel col-6", children: [_jsx("h2", { className: "sec", children: "Open action items" }), i.actionItems.open.length
                                ? _jsx("ul", { className: "bullets", children: i.actionItems.open.map((t, n) => _jsx("li", { children: t }, n)) })
                                : _jsxs("p", { className: "muted", children: ["Nothing outstanding. ", i.actionItems.total > 0 && 'All caught up.'] })] }), _jsxs("section", { className: "panel", children: [_jsx("h2", { className: "sec", children: "Journaling consistency" }), _jsx(ConsistencyGrid, { data: i.consistency }), _jsxs("p", { className: "muted", children: [i.reflectionPatterns.commonHour !== null && (_jsxs(_Fragment, { children: ["You usually write around ", formatHour(i.reflectionPatterns.commonHour), ". "] })), i.reflectionPatterns.entriesWithDecisions, " of your entries recorded a decision."] })] }), _jsxs("section", { className: "panel reflection col-8", children: [_jsxs("h2", { className: "sec", children: [_jsx("img", { src: marks.aiMark, alt: "", width: 18, height: 18 }), "Gemini reflection"] }), reflection && _jsx("blockquote", { children: reflection }), reflectionNote && _jsx("p", { className: "muted", children: reflectionNote }), !reflection && !reflectionNote && (_jsx("p", { className: "muted", children: "Ask Gemini to look across your recent entries and name what it sees." })), error && _jsx(ErrorNote, { message: error }), _jsx("button", { type: "button", className: "btn", onClick: () => void reflect(), disabled: thinking, children: thinking ? 'Thinking…' : reflection ? 'Reflect again' : 'Generate reflection' })] }), _jsxs("section", { className: "panel col-4", children: [_jsx("h2", { className: "sec", children: "Categories" }), _jsx("ul", { className: "legend legend--plain", children: i.categories.map((c) => (_jsxs("li", { children: [titleCase(c.category), _jsx("b", { children: c.count })] }, c.category))) })] })] }))] }));
}
const formatHour = (h) => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' });
function Kpi({ value, label, note }) {
    return (_jsxs("div", { className: "kpi", children: [_jsx("b", { children: value }), _jsx("small", { children: label }), note && _jsx("span", { className: "stat__note", children: note })] }));
}
