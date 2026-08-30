import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoadingBlock } from './components/Skeleton';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
// The dashboard and login ship in the main bundle; the rest load on demand.
const NewJournal = lazy(() => import('./pages/NewJournal').then((m) => ({ default: m.NewJournal })));
const Entries = lazy(() => import('./pages/Entries').then((m) => ({ default: m.Entries })));
const EntryDetail = lazy(() => import('./pages/EntryDetail').then((m) => ({ default: m.EntryDetail })));
const Conversations = lazy(() => import('./pages/Conversations').then((m) => ({ default: m.Conversations })));
const Insights = lazy(() => import('./pages/Insights').then((m) => ({ default: m.Insights })));
const Calendar = lazy(() => import('./pages/Calendar').then((m) => ({ default: m.Calendar })));
const Goals = lazy(() => import('./pages/Goals').then((m) => ({ default: m.Goals })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));
export default function App() {
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsxs(Route, { element: _jsx(ProtectedRoute, { children: _jsx(AppLayout, {}) }), children: [_jsx(Route, { index: true, element: _jsx(Dashboard, {}) }), _jsx(Route, { path: "new", element: _jsx(Lazy, { children: _jsx(NewJournal, {}) }) }), _jsx(Route, { path: "entries", element: _jsx(Lazy, { children: _jsx(Entries, {}) }) }), _jsx(Route, { path: "entries/:id", element: _jsx(Lazy, { children: _jsx(EntryDetail, {}) }) }), _jsx(Route, { path: "conversations", element: _jsx(Lazy, { children: _jsx(Conversations, {}) }) }), _jsx(Route, { path: "insights", element: _jsx(Lazy, { children: _jsx(Insights, {}) }) }), _jsx(Route, { path: "calendar", element: _jsx(Lazy, { children: _jsx(Calendar, {}) }) }), _jsx(Route, { path: "goals", element: _jsx(Lazy, { children: _jsx(Goals, {}) }) }), _jsx(Route, { path: "settings", element: _jsx(Lazy, { children: _jsx(Settings, {}) }) }), _jsx(Route, { path: "*", element: _jsx(Lazy, { children: _jsx(NotFound, {}) }) })] })] }));
}
const Lazy = ({ children }) => (_jsx(Suspense, { fallback: _jsx(LoadingBlock, {}), children: children }));
