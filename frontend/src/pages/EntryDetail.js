import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { coverFor, marks } from '../assets';
import { fullDate, readingTime, titleCase } from '../utils/format';
import { MOOD_LABEL } from '../types';
export function EntryDetail() {
    const { id = '' } = useParams();
    const navigate = useNavigate();
    const [entry, setEntry] = useState(null);
    const [transcript, setTranscript] = useState(null);
    const [showTranscript, setShowTranscript] = useState(false);
    const [editing, setEditing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [actionError, setActionError] = useState(null);
    const state = useAsync(async () => {
        const { entry: e } = await api.getJournal(id);
        setEntry(e);
        return e;
    }, [id]);
    const current = entry ?? state.data;
    if (state.loading)
        return _jsx(LoadingBlock, { label: "Opening your entry" });
    if (state.error)
        return _jsx(ErrorNote, { message: state.error, onRetry: state.reload });
    if (!current)
        return null;
    const patch = async (changes) => {
        const previous = current;
        setEntry({ ...current, ...changes });
        try {
            const { entry: saved } = await api.updateJournal(current.id, changes);
            setEntry(saved);
        }
        catch (err) {
            setEntry(previous);
            setActionError(err.message);
        }
    };
    const remove = async () => {
        if (!window.confirm('Delete this entry? This cannot be undone.'))
            return;
        setBusy(true);
        try {
            await api.deleteJournal(current.id);
            navigate('/entries');
        }
        catch (err) {
            setActionError(err.message);
            setBusy(false);
        }
    };
    const loadTranscript = async () => {
        setShowTranscript((v) => !v);
        if (transcript || !current.conversationId)
            return;
        try {
            const { conversation } = await api.getConversation(current.conversationId);
            setTranscript(conversation);
        }
        catch (err) {
            setActionError(err.message);
        }
    };
    return (_jsxs("article", { className: "entry", children: [_jsxs(Link, { className: "back-link", to: "/entries", children: [_jsx(Icon, { name: "back", size: 16 }), " All entries"] }), _jsxs("div", { className: "entry__hero", children: [_jsx(Art, { art: coverFor(current), priority: true, decorative: true }), _jsxs("div", { className: "entry__head", children: [_jsx("span", { className: "chip chip--onart", children: titleCase(current.category) }), _jsx("h1", { children: current.title }), _jsxs("div", { className: "entry__meta", children: [_jsx("time", { dateTime: current.createdAt, children: fullDate(current.createdAt) }), _jsx("span", { children: MOOD_LABEL[current.mood] }), _jsxs("span", { children: [readingTime(current), " min read"] })] })] })] }), _jsxs("div", { className: "entry__toolbar", children: [_jsxs("button", { type: "button", className: `btn btn--ghost ${current.favorite ? 'is-on' : ''}`, onClick: () => void patch({ favorite: !current.favorite }), "aria-pressed": current.favorite, children: [_jsx(Icon, { name: "star", size: 16 }), " ", current.favorite ? 'Favourited' : 'Favourite'] }), _jsxs("button", { type: "button", className: "btn btn--ghost", onClick: () => setEditing((v) => !v), children: [_jsx(Icon, { name: "edit", size: 16 }), " ", editing ? 'Done editing' : 'Edit'] }), current.conversationId && (_jsxs("button", { type: "button", className: "btn btn--ghost", onClick: () => void loadTranscript(), children: [_jsx(Icon, { name: "chat", size: 16 }), " ", showTranscript ? 'Hide' : 'Show', " original conversation"] })), _jsxs("button", { type: "button", className: "btn btn--danger", onClick: () => void remove(), disabled: busy, children: [_jsx(Icon, { name: "trash", size: 16 }), " Delete"] })] }), actionError && _jsx(ErrorNote, { message: actionError }), _jsxs("div", { className: "entry__body", children: [_jsx("div", { children: editing ? (_jsx(EditForm, { entry: current, onSave: patch, onDone: () => setEditing(false) })) : (_jsxs(_Fragment, { children: [_jsx("p", { className: "prose", children: current.summary || 'No summary was written for this entry.' }), _jsx(Section, { title: "Key thoughts", items: current.keyThoughts }), _jsx(Section, { title: "Decisions", items: current.decisions }), current.actionItems.length > 0 && (_jsxs("section", { className: "panel", children: [_jsx("h2", { className: "sec", children: "Action items" }), _jsx("ul", { className: "checklist", children: current.actionItems.map((item, i) => (_jsx("li", { children: _jsxs("label", { children: [_jsx("input", { type: "checkbox", checked: item.done, onChange: () => void patch({
                                                                actionItems: current.actionItems.map((a, j) => (j === i ? { ...a, done: !a.done } : a)),
                                                            }) }), _jsx("span", { className: item.done ? 'is-done' : '', children: item.text })] }) }, `${item.text}-${i}`))) })] })), current.themes.length > 0 && (_jsx("div", { className: "tags", children: current.themes.map((t) => (_jsx(Link, { className: "chip", to: `/entries?q=${encodeURIComponent(t)}`, children: t }, t))) })), showTranscript && (_jsxs("section", { className: "panel transcript", children: [_jsx("h2", { className: "sec", children: "Original conversation" }), !transcript && _jsx(LoadingBlock, { label: "Loading the conversation" }), transcript?.messages.map((m, i) => (_jsx("div", { className: `msg ${m.role === 'user' ? 'msg--you' : ''}`, children: _jsxs("div", { children: [_jsx("small", { children: m.role === 'model' ? 'Gemini' : 'You' }), _jsx("div", { className: "bubble", children: m.text })] }) }, i)))] }))] })) }), _jsx("aside", { className: "rail", children: _jsxs("div", { className: "panel", children: [_jsxs("h2", { className: "sec", children: [_jsx("img", { src: marks.aiMark, alt: "", width: 18, height: 18 }), "Gemini reflection"] }), _jsx("p", { className: "muted", children: "Reflections look across all of your entries rather than one. Open Insights to generate the current one." }), _jsx(Link, { className: "btn btn--ghost btn--full", to: "/insights", children: "Open insights" })] }) })] })] }));
}
function Section({ title, items }) {
    if (items.length === 0)
        return null;
    return (_jsxs("section", { className: "panel", children: [_jsx("h2", { className: "sec", children: title }), _jsx("ul", { className: "bullets", children: items.map((t, i) => _jsx("li", { children: t }, `${t}-${i}`)) })] }));
}
function EditForm({ entry, onSave, onDone }) {
    const [title, setTitle] = useState(entry.title);
    const [summary, setSummary] = useState(entry.summary);
    const [saving, setSaving] = useState(false);
    return (_jsxs("div", { className: "panel form", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "edit-title", children: "Title" }), _jsx("input", { id: "edit-title", value: title, maxLength: 120, onChange: (e) => setTitle(e.target.value) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "edit-summary", children: "Summary" }), _jsx("textarea", { id: "edit-summary", rows: 8, value: summary, onChange: (e) => setSummary(e.target.value) })] }), _jsxs("div", { className: "form__actions", children: [_jsx("button", { type: "button", className: "btn", disabled: saving || !title.trim(), onClick: async () => {
                            setSaving(true);
                            await onSave({ title: title.trim(), summary });
                            setSaving(false);
                            onDone();
                        }, children: saving ? 'Saving…' : 'Save changes' }), _jsx("button", { type: "button", className: "btn btn--ghost", onClick: onDone, children: "Cancel" })] })] }));
}
