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
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
      >
        <Route index element={<Dashboard />} />
        <Route path="new" element={<Lazy><NewJournal /></Lazy>} />
        <Route path="entries" element={<Lazy><Entries /></Lazy>} />
        <Route path="entries/:id" element={<Lazy><EntryDetail /></Lazy>} />
        <Route path="conversations" element={<Lazy><Conversations /></Lazy>} />
        <Route path="insights" element={<Lazy><Insights /></Lazy>} />
        <Route path="calendar" element={<Lazy><Calendar /></Lazy>} />
        <Route path="goals" element={<Lazy><Goals /></Lazy>} />
        <Route path="settings" element={<Lazy><Settings /></Lazy>} />
        <Route path="*" element={<Lazy><NotFound /></Lazy>} />
      </Route>
    </Routes>
  );
}

const Lazy = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<LoadingBlock />}>{children}</Suspense>
);
