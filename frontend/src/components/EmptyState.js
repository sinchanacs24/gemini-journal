import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Art } from './Art';
import { emptyArt } from '../assets';
/** An empty screen is an invitation to act, so every one of these offers a next step. */
export function EmptyState({ kind, title, body, action }) {
    return (_jsxs("div", { className: "empty", children: [_jsx(Art, { art: emptyArt[kind], width: 300, height: 225 }), _jsx("h3", { children: title }), _jsx("p", { children: body }), action] }));
}
