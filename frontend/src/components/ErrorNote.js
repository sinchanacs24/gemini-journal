import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Errors say what happened and what to do, and never expose internals. */
export function ErrorNote({ message, onRetry }) {
    return (_jsxs("div", { className: "error-note", role: "alert", children: [_jsx("span", { children: message }), onRetry && (_jsx("button", { type: "button", className: "btn btn--ghost", onClick: onRetry, children: "Try again" }))] }));
}
