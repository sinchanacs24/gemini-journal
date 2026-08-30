import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import { GeminiTyping } from '../components/GeminiTyping';
import { ErrorNote } from '../components/ErrorNote';
import { LoadingBlock } from '../components/Skeleton';
import { marks } from '../assets';
import { timeOnly, titleCase } from '../utils/format';
import { CATEGORIES, MOODS, MOOD_LABEL, } from '../types';
/**
 * The journaling flow: a multi-turn conversation, then a Gemini-generated
 * summary the person edits before anything is saved.
 */
export function NewJournal() {
    const [params, setParams] = useSearchParams();
    const navigate = useNavigate();
    const conversationId = params.get('c');
    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(Boolean(conversationId));
    const [error, setError] = useState(null);
    const [phase, setPhase] = useState('chat');
    const [draft, setDraft] = useState(null);
    const [saving, setSaving] = useState(false);
    const endRef = useRef(null);
    useEffect(() => {
        if (!conversationId) {
            setLoading(false);
            return;
        }
        let active = true;
        setLoading(true);
        api.getConversation(conversationId)
            .then(({ conversation: c }) => {
            if (!active)
                return;
            setConversation(c);
            setMessages(c.messages);
        })
            .catch((err) => active && setError(err.message))
            .finally(() => active && setLoading(false));
        return () => { active = false; };
    }, [conversationId]);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [messages.length, sending]);
    const send = async (e) => {
        e.preventDefault();
        const text = input.trim();
        if (!text || sending)
            return;
        setInput('');
        setError(null);
        setSending(true);
        // Optimistic: the person sees their own words immediately.
        setMessages((m) => [...m, { role: 'user', text, createdAt: new Date().toISOString() }]);
        try {
            if (!conversation) {
                const { conversation: created } = await api.startConversation(text);
                setConversation(created);
                setMessages(created.messages);
                setParams({ c: created.id }, { replace: true });
            }
            else {
                const { conversation: updated } = await api.sendMessage(conversation.id, text);
                if (updated) {
                    setConversation(updated);
                    setMessages(updated.messages);
                }
            }
        }
        catch (err) {
            setError(err.message);
            setMessages((m) => m.slice(0, -1));
            setInput(text);
        }
        finally {
            setSending(false);
        }
    };
    const finish = async () => {
        if (!conversation)
            return;
        setError(null);
        setSaving(true);
        try {
            const { draft: d } = await api.summarise(conversation.id);
            setDraft(d);
            setPhase('review');
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setSaving(false);
        }
    };
    const save = async () => {
        if (!draft || !conversation)
            return;
        setSaving(true);
        setError(null);
        try {
            const { entry } = await api.createJournal({
                ...draft,
                actionItems: draft.actionItems.map((text) => ({ text, done: false })),
                conversationId: conversation.id,
            });
            navigate(`/entries/${entry.id}`);
        }
        catch (err) {
            setError(err.message);
            setSaving(false);
        }
    };
    if (loading)
        return _jsx(LoadingBlock, { label: "Opening the conversation" });
    if (phase === 'review' && draft) {
        return (_jsx(ReviewDraft, { draft: draft, onChange: setDraft, onSave: save, saving: saving, error: error, onBack: () => setPhase('chat') }));
    }
    return (_jsxs("div", { className: "chat-page", children: [_jsxs("header", { className: "page-head", children: [_jsxs("div", { children: [_jsx("h1", { children: conversation?.title ?? 'New journal' }), _jsx("p", { children: "Think out loud. When you are done, Gemini will draft a summary you can edit." })] }), messages.length > 0 && (_jsx("button", { type: "button", className: "btn", onClick: () => void finish(), disabled: saving, children: saving ? 'Summarising…' : 'Finish & summarise' }))] }), _jsxs("div", { className: "thread", children: [messages.length === 0 && (_jsxs("div", { className: "thread__intro", children: [_jsx("img", { src: marks.aiOrb, alt: "", width: 54, height: 54 }), _jsx("p", { children: "What is on your mind today? Start anywhere \u2014 a worry, a decision, or how the day went." })] })), messages.map((m, i) => (_jsxs("div", { className: `msg ${m.role === 'user' ? 'msg--you' : ''}`, children: [m.role === 'model' && _jsx("img", { src: marks.aiMark, alt: "", width: 24, height: 24 }), _jsxs("div", { children: [_jsxs("small", { children: [m.role === 'model' ? 'Gemini' : 'You', " \u00B7 ", timeOnly(m.createdAt)] }), _jsx("div", { className: "bubble", children: m.text })] })] }, `${m.createdAt}-${i}`))), sending && _jsx(GeminiTyping, {}), _jsx("div", { ref: endRef })] }), error && _jsx(ErrorNote, { message: error }), _jsxs("form", { className: "composer", onSubmit: send, children: [_jsx("label", { className: "sr-only", htmlFor: "msg", children: "Your message" }), _jsx("textarea", { id: "msg", value: input, onChange: (e) => setInput(e.target.value), placeholder: "Continue the conversation\u2026", rows: 2, maxLength: 8000, onKeyDown: (e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                void send(e);
                            }
                        } }), _jsx("button", { type: "submit", className: "btn btn--round", disabled: !input.trim() || sending, "aria-label": "Send message", children: _jsx(Icon, { name: "send" }) })] })] }));
}
/** Nothing reaches Firestore until the person has seen and approved it. */
function ReviewDraft({ draft, onChange, onSave, onBack, saving, error }) {
    const set = (key, value) => onChange({ ...draft, [key]: value });
    const listField = (key, label) => (_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: key, children: label }), _jsx("textarea", { id: key, rows: 3, value: draft[key].join('\n'), onChange: (e) => set(key, e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)), placeholder: "One per line" })] }));
    return (_jsxs("div", { className: "review", children: [_jsxs("header", { className: "page-head", children: [_jsxs("div", { children: [_jsx("h1", { children: "Review your entry" }), _jsx("p", { children: "Gemini drafted this from your conversation. Edit anything before you save it." })] }), _jsxs("button", { type: "button", className: "btn btn--ghost", onClick: onBack, children: [_jsx(Icon, { name: "back", size: 16 }), " Back to chat"] })] }), _jsxs("div", { className: "panel form", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "title", children: "Title" }), _jsx("input", { id: "title", value: draft.title, maxLength: 120, onChange: (e) => set('title', e.target.value) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "summary", children: "Summary" }), _jsx("textarea", { id: "summary", rows: 5, value: draft.summary, onChange: (e) => set('summary', e.target.value) })] }), listField('keyThoughts', 'Key thoughts'), listField('decisions', 'Decisions'), listField('actionItems', 'Action items'), listField('themes', 'Themes'), _jsxs("div", { className: "field-row", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mood", children: "Mood" }), _jsx("select", { id: "mood", value: draft.mood, onChange: (e) => set('mood', e.target.value), children: MOODS.map((m) => _jsx("option", { value: m, children: MOOD_LABEL[m] }, m)) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "category", children: "Category" }), _jsx("select", { id: "category", value: draft.category, onChange: (e) => set('category', e.target.value), children: CATEGORIES.map((c) => _jsx("option", { value: c, children: titleCase(c) }, c)) })] })] }), error && _jsx(ErrorNote, { message: error }), _jsx("div", { className: "form__actions", children: _jsx("button", { type: "button", className: "btn", onClick: onSave, disabled: saving || !draft.title.trim(), children: saving ? 'Saving…' : 'Save to my journal' }) })] })] }));
}
