import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { relativeDate } from '../utils/format';
export function Conversations() {
    const [rows, setRows] = useState(null);
    const [error, setError] = useState(null);
    const state = useAsync(async () => {
        const { conversations } = await api.listConversations();
        setRows(conversations);
        return conversations;
    }, []);
    const remove = async (id) => {
        if (!window.confirm('Delete this conversation? The journal entry it produced is kept.'))
            return;
        const previous = rows;
        setRows((r) => r?.filter((c) => c.id !== id) ?? r);
        try {
            await api.deleteConversation(id);
        }
        catch (err) {
            setRows(previous ?? null);
            setError(err.message);
        }
    };
    const list = rows ?? state.data;
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "page-head", children: [_jsxs("div", { children: [_jsx("h1", { children: "Conversations" }), _jsx("p", { children: "Every thread you have had with Gemini. Pick one up where you left it." })] }), _jsx(Link, { className: "btn", to: "/new", children: "New conversation" })] }), state.error && _jsx(ErrorNote, { message: state.error, onRetry: state.reload }), error && _jsx(ErrorNote, { message: error }), state.loading && _jsx(LoadingBlock, { label: "Loading conversations" }), !state.loading && list && list.length === 0 && (_jsx(EmptyState, { kind: "conversations", title: "No conversations yet.", body: "Start one and it will be saved here so you can continue it any time.", action: _jsx(Link, { className: "btn", to: "/new", children: "Start a conversation" }) })), list && list.length > 0 && (_jsx("ul", { className: "rows", children: list.map((c) => (_jsxs("li", { className: "row", children: [_jsxs("div", { className: "row__main", children: [_jsx("h2", { children: _jsx(Link, { to: `/new?c=${c.id}`, children: c.title }) }), _jsx("p", { children: c.lastMessage || 'No messages yet.' }), _jsxs("small", { children: [relativeDate(c.updatedAt), " \u00B7 ", c.messageCount, " message", c.messageCount === 1 ? '' : 's', c.journalEntryId && (_jsxs(_Fragment, { children: [" \u00B7 ", _jsx(Link, { to: `/entries/${c.journalEntryId}`, children: "saved as an entry" })] }))] })] }), _jsxs("div", { className: "row__actions", children: [_jsx(Link, { className: "btn btn--ghost", to: `/new?c=${c.id}`, children: "Continue" }), _jsx("button", { type: "button", className: "icon-btn", onClick: () => void remove(c.id), "aria-label": `Delete conversation: ${c.title}`, children: _jsx(Icon, { name: "trash", size: 16 }) })] })] }, c.id))) }))] }));
}
