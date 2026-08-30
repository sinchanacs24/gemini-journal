import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from '../components/Icon';
import { PrivacyCard } from '../components/PrivacyCard';
import { marks } from '../assets';
import { useTheme } from '../hooks/useTheme';
const NAV = [
    { to: '/', label: 'Home', icon: 'home', end: true },
    { to: '/new', label: 'New journal', icon: 'plus' },
    { to: '/entries', label: 'My entries', icon: 'book' },
    { to: '/conversations', label: 'Conversations', icon: 'chat' },
    { to: '/insights', label: 'Insights', icon: 'chart' },
    { to: '/calendar', label: 'Calendar', icon: 'calendar' },
    { to: '/goals', label: 'Goals', icon: 'target' },
    { to: '/settings', label: 'Settings', icon: 'settings' },
];
export function AppLayout() {
    const { user, signOutUser } = useAuth();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [query, setQuery] = useState('');
    const { theme, toggle } = useTheme();
    const navigate = useNavigate();
    const submitSearch = (e) => {
        e.preventDefault();
        navigate(`/entries?q=${encodeURIComponent(query.trim())}`);
        setDrawerOpen(false);
    };
    return (_jsxs("div", { className: "app", children: [_jsx("a", { href: "#main", className: "skip-link", children: "Skip to content" }), _jsxs("aside", { className: `sidebar ${drawerOpen ? 'is-open' : ''}`, id: "sidebar", children: [_jsxs("div", { className: "sidebar__brand", children: [_jsx("img", { src: marks.aiMark, alt: "", width: 32, height: 32 }), _jsxs("span", { children: ["Gemini Journal", _jsx("small", { children: "Your personal AI companion" })] })] }), _jsx("nav", { className: "sidebar__nav", "aria-label": "Main", children: NAV.map((item) => (_jsxs(NavLink, { to: item.to, end: 'end' in item ? item.end : false, onClick: () => setDrawerOpen(false), className: ({ isActive }) => (isActive ? 'is-active' : ''), children: [_jsx(Icon, { name: item.icon }), item.label] }, item.to))) }), _jsxs("div", { className: "sidebar__foot", children: [_jsx(PrivacyCard, {}), _jsxs("div", { className: "me", children: [user?.photoURL
                                        ? _jsx("img", { className: "avatar", src: user.photoURL, alt: "", width: 36, height: 36, referrerPolicy: "no-referrer" })
                                        : _jsx("span", { className: "avatar avatar--fallback", "aria-hidden": "true", children: (user?.displayName ?? user?.email ?? '?').charAt(0).toUpperCase() }), _jsxs("span", { className: "me__text", children: [user?.displayName ?? 'Signed in', _jsx("small", { children: user?.email })] })] }), _jsxs("button", { type: "button", className: "btn btn--ghost btn--full", onClick: () => void signOutUser(), children: [_jsx(Icon, { name: "logout", size: 16 }), " Log out"] })] })] }), drawerOpen && _jsx("div", { className: "scrim", onClick: () => setDrawerOpen(false), "aria-hidden": "true" }), _jsxs("div", { className: "main", children: [_jsxs("header", { className: "topbar", children: [_jsx("button", { type: "button", className: "icon-btn only-mobile", "aria-label": "Open navigation", "aria-expanded": drawerOpen, "aria-controls": "sidebar", onClick: () => setDrawerOpen((v) => !v), children: _jsx(Icon, { name: "menu" }) }), _jsxs("form", { className: "search", role: "search", onSubmit: submitSearch, children: [_jsx(Icon, { name: "search", size: 17 }), _jsx("input", { type: "search", value: query, onChange: (e) => setQuery(e.target.value), placeholder: "Search entries, thoughts\u2026", "aria-label": "Search your entries" })] }), _jsx("button", { type: "button", className: "icon-btn", onClick: toggle, "aria-label": theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme', children: _jsx(Icon, { name: theme === 'dark' ? 'sun' : 'moon' }) }), _jsxs("span", { className: "chip chip--secure", children: [_jsx("img", { src: marks.privacyShield, alt: "", width: 15, height: 12 }), " Private & secure"] })] }), _jsx("main", { id: "main", className: "content", children: _jsx(Outlet, {}) })] })] }));
}
