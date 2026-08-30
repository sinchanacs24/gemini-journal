import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { marks } from '../assets';
/** Unauthenticated visitors are sent to the login page, keeping where they were headed. */
export function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) {
        return (_jsxs("div", { className: "boot", role: "status", "aria-live": "polite", children: [_jsx("img", { src: marks.aiOrb, alt: "", width: 64, height: 64 }), _jsx("p", { children: "Opening your journal\u2026" })] }));
    }
    if (!user)
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: location.pathname } });
    return _jsx(_Fragment, { children: children });
}
