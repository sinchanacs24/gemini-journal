import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { api } from '../services/api';
import { useAsync } from '../hooks/useAsync';
import { Icon } from '../components/Icon';
import { EmptyState } from '../components/EmptyState';
import { LoadingBlock } from '../components/Skeleton';
import { ErrorNote } from '../components/ErrorNote';
import { shortDate } from '../utils/format';
export function Goals() {
    const [goals, setGoals] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [targetDate, setTargetDate] = useState('');
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);
    const state = useAsync(async () => {
        const { goals: rows } = await api.listGoals();
        setGoals(rows);
        return rows;
    }, []);
    const list = goals ?? state.data ?? [];
    const create = async (e) => {
        e.preventDefault();
        if (!title.trim() || saving)
            return;
        setSaving(true);
        setError(null);
        try {
            const { goal } = await api.createGoal({
                title: title.trim(),
                description: description.trim(),
                targetDate: targetDate ? new Date(targetDate).toISOString() : null,
                progress: 0,
            });
            setGoals([goal, ...list]);
            setTitle('');
            setDescription('');
            setTargetDate('');
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setSaving(false);
        }
    };
    const setProgress = async (goal, progress) => {
        setGoals(list.map((g) => (g.id === goal.id ? { ...g, progress } : g)));
        try {
            await api.updateGoal(goal.id, { progress });
        }
        catch (err) {
            setGoals(list);
            setError(err.message);
        }
    };
    const remove = async (goal) => {
        if (!window.confirm(`Delete "${goal.title}"?`))
            return;
        const previous = list;
        setGoals(list.filter((g) => g.id !== goal.id));
        try {
            await api.deleteGoal(goal.id);
        }
        catch (err) {
            setGoals(previous);
            setError(err.message);
        }
    };
    return (_jsxs(_Fragment, { children: [_jsx("header", { className: "page-head", children: _jsxs("div", { children: [_jsx("h1", { children: "Goals" }), _jsx("p", { children: "A few things you are working towards, and how far along they are." })] }) }), _jsxs("form", { className: "panel form form--inline", onSubmit: create, children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "goal-title", children: "Goal" }), _jsx("input", { id: "goal-title", value: title, maxLength: 120, required: true, placeholder: "Ship the ideathon build", onChange: (e) => setTitle(e.target.value) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "goal-desc", children: "Description" }), _jsx("input", { id: "goal-desc", value: description, maxLength: 1000, placeholder: "What does done look like?", onChange: (e) => setDescription(e.target.value) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "goal-date", children: "Target date" }), _jsx("input", { id: "goal-date", type: "date", value: targetDate, onChange: (e) => setTargetDate(e.target.value) })] }), _jsx("button", { type: "submit", className: "btn", disabled: !title.trim() || saving, children: saving ? 'Adding…' : 'Add goal' })] }), error && _jsx(ErrorNote, { message: error }), state.error && _jsx(ErrorNote, { message: state.error, onRetry: state.reload }), state.loading && _jsx(LoadingBlock, { label: "Loading your goals" }), !state.loading && list.length === 0 && (_jsx(EmptyState, { kind: "goals", title: "No goals yet.", body: "Add one above. Progress you record here shows up in your insights." })), _jsx("div", { className: "goals", children: list.map((goal) => (_jsxs("article", { className: "panel goal", children: [_jsxs("div", { className: "goal__head", children: [_jsx("h2", { children: goal.title }), _jsx("button", { type: "button", className: "icon-btn", onClick: () => void remove(goal), "aria-label": `Delete goal: ${goal.title}`, children: _jsx(Icon, { name: "trash", size: 16 }) })] }), goal.description && _jsx("p", { children: goal.description }), goal.targetDate && _jsxs("small", { className: "muted", children: ["Target ", shortDate(goal.targetDate)] }), _jsxs("label", { className: "goal__progress", children: [_jsxs("span", { children: ["Progress ", _jsxs("b", { children: [goal.progress, "%"] })] }), _jsx("input", { type: "range", min: 0, max: 100, step: 5, value: goal.progress, onChange: (e) => void setProgress(goal, Number(e.target.value)), "aria-label": `Progress for ${goal.title}` })] })] }, goal.id))) })] }));
}
