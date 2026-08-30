import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { marks } from '../assets';
/** Shown while a Gemini call is in flight, so the chat never looks stalled. */
export function GeminiTyping() {
    return (_jsxs("div", { className: "typing", role: "status", "aria-live": "polite", children: [_jsx("img", { src: marks.aiOrb, alt: "", width: 26, height: 26 }), _jsxs("span", { className: "typing__dots", "aria-hidden": "true", children: [_jsx("i", {}), _jsx("i", {}), _jsx("i", {})] }), _jsx("span", { className: "sr-only", children: "Gemini is thinking" })] }));
}
