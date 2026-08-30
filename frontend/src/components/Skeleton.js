import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Placeholder blocks shown while data loads, so no screen is ever blank. */
export function Skeleton({ height = 16, width = '100%', radius = 8 }) {
    return _jsx("span", { className: "skeleton", style: { height, width, borderRadius: radius }, "aria-hidden": "true" });
}
export function CardSkeleton() {
    return (_jsxs("div", { className: "card", "aria-hidden": "true", children: [_jsx(Skeleton, { height: 150, radius: 0 }), _jsxs("div", { className: "card__body", children: [_jsx(Skeleton, { height: 15, width: "70%" }), _jsx(Skeleton, { height: 12 }), _jsx(Skeleton, { height: 12, width: "45%" })] })] }));
}
export function LoadingBlock({ label = 'Loading' }) {
    return (_jsxs("div", { className: "loading", role: "status", "aria-live": "polite", children: [_jsx("span", { className: "spinner" }), " ", label] }));
}
