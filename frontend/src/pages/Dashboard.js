import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { JournalCard } from '../components/JournalCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton, Skeleton } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { backgrounds, marks } from '../assets';
import { greeting } from '../utils/format';
export function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [draft, setDraft] = useState('');
    const [starting, setStarting] = useState(false);
    const [startError, setStartError] = useState(null);
    const stats = useAsync(() => api.stats().then((r) => r.stats), []);
    const recent = useAsync(() => api.listJournals().then((r) => r.entries.slice(0, 4)), []);
    const firstName = (user?.displayName ?? '').split(' ')[0] || 'there';
    /** Starting a journal creates a real conversation, then hands over to the chat page. */
    const start = async (e) => {
        e.preventDefault();
        const message = draft.trim();
        if (!message || starting)
            return;
        setStarting(true);
        setStartError(null);
        try {
            const { conversation } = await api.startConversation(message);
            navigate(`/new?c=${conversation.id}`);
        }
        catch (err) {
            setStartError(err.message);
            setStarting(false);
        }
    };
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "hero", children: [_jsx(Art, { art: backgrounds.dashboardHero, className: "hero__art", priority: true, decorative: true }), _jsx("div", { className: "hero__scrim" }), _jsxs("div", { className: "hero__content", children: [_jsxs("h1", { children: [greeting(), ", ", firstName, _jsx("img", { src: marks.aiMark, alt: "", width: 26, height: 26, className: "hero__spark" })] }), _jsx("p", { children: "Take a moment to reflect, plan and grow with Gemini." }), _jsxs("form", { className: "compose", onSubmit: start, children: [_jsxs("h2", { children: [_jsx("img", { src: marks.aiMark, alt: "", width: 22, height: 22 }), "Continue your conversation"] }), _jsx("p", { children: "Talk to Gemini about anything on your mind." }), _jsx("label", { className: "sr-only", htmlFor: "compose", children: "What is on your mind?" }), _jsx("textarea", { id: "compose", value: draft, onChange: (e) => setDraft(e.target.value), placeholder: "What's on your mind?", maxLength: 8000, rows: 3 }), startError && _jsx(ErrorNote, { message: startError }), _jsx("div", { className: "compose__row", children: _jsxs("button", { type: "submit", className: "btn", disabled: !draft.trim() || starting, children: [starting ? 'Starting…' : 'Start journaling', " ", _jsx(Icon, { name: "send", size: 16 })] }) })] })] })] }), _jsxs("section", { className: "stats", "aria-label": "Your activity", children: [stats.loading && Array.from({ length: 4 }, (_, i) => (_jsxs("div", { className: "stat", children: [_jsx(Skeleton, { height: 28, width: "50%" }), _jsx(Skeleton, { height: 12 })] }, i))), stats.data && (_jsxs(_Fragment, { children: [_jsx(Stat, { value: stats.data.totalJournals, label: "Total journals" }), _jsx(Stat, { value: stats.data.totalConversations, label: "Conversations" }), _jsx(Stat, { value: stats.data.currentStreak, label: stats.data.currentStreak === 1 ? 'Day streak' : 'Day streak', note: stats.data.longestStreak ? `Longest ${stats.data.longestStreak}` : undefined }), _jsx(Stat, { value: stats.data.entriesThisWeek, label: "This week", note: `Goal ${stats.data.weeklyGoal}` })] }))] }), _jsxs("section", { className: "section", children: [_jsxs("h2", { className: "section__head", children: ["Recent journal entries", _jsx(Link, { to: "/entries", children: "View all" })] }), recent.error && _jsx(ErrorNote, { message: recent.error, onRetry: recent.reload }), recent.loading && (_jsx("div", { className: "cards", children: Array.from({ length: 4 }, (_, i) => _jsx(CardSkeleton, {}, i)) })), recent.data && recent.data.length === 0 && (_jsx(EmptyState, { kind: "entries", title: "Your story starts here.", body: "Write your first entry and it will appear here with its own artwork.", action: _jsx(Link, { className: "btn", to: "/new", children: "Start journaling" }) })), recent.data && recent.data.length > 0 && (_jsx("div", { className: "cards", children: recent.data.map((entry) => _jsx(JournalCard, { entry: entry }, entry.id)) }))] })] }));
}
function Stat({ value, label, note }) {
    return (_jsxs("div", { className: "stat", children: [_jsx("b", { children: value }), _jsx("small", { children: label }), note && _jsx("span", { className: "stat__note", children: note })] }));
}
