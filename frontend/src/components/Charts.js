import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Small inline SVG charts. No charting dependency: the shapes are simple, and
 * hand-rolled SVG keeps the bundle small and the labels accessible.
 */
const RING_COLORS = ['#8b5cf6', '#7db8f0', '#8fe3d0', '#ffc48a', '#f5a0c8', '#c4b5fd'];
export function ThemeRing({ data, total }) {
    const r = 50;
    const circumference = 2 * Math.PI * r;
    let offset = 0;
    return (_jsxs("div", { className: "ring", children: [_jsxs("svg", { viewBox: "0 0 130 130", width: "130", height: "130", role: "img", "aria-label": data.map((d) => `${d.theme} ${d.share}%`).join(', ') || 'No themes yet', children: [_jsx("circle", { cx: "65", cy: "65", r: r, fill: "none", stroke: "var(--indigo)", strokeWidth: "16" }), data.slice(0, 6).map((d, i) => {
                        const len = (d.share / 100) * circumference;
                        const el = (_jsx("circle", { cx: "65", cy: "65", r: r, fill: "none", stroke: RING_COLORS[i % RING_COLORS.length], strokeWidth: "16", strokeDasharray: `${len} ${circumference - len}`, strokeDashoffset: -offset, transform: "rotate(-90 65 65)" }, d.theme));
                        offset += len;
                        return el;
                    }), _jsx("text", { x: "65", y: "62", textAnchor: "middle", fill: "var(--text)", fontSize: "24", fontWeight: "700", children: total }), _jsx("text", { x: "65", y: "80", textAnchor: "middle", fill: "var(--muted)", fontSize: "10", children: "entries" })] }), _jsx("ul", { className: "legend", children: data.slice(0, 6).map((d, i) => (_jsxs("li", { children: [_jsx("i", { style: { background: RING_COLORS[i % RING_COLORS.length] } }), d.theme, _jsxs("b", { children: [d.share, "%"] })] }, d.theme))) })] }));
}
export function MoodLine({ series }) {
    if (series.length < 2)
        return null;
    const w = 700;
    const h = 170;
    const pad = 14;
    const step = (w - pad * 2) / (series.length - 1);
    const y = (score) => h - pad - ((score - 1) / 4) * (h - pad * 2);
    const points = series.map((p, i) => `${pad + i * step} ${y(p.score)}`);
    const area = `M ${points[0]} L ${points.slice(1).join(' L ')} L ${w - pad} ${h - pad} L ${pad} ${h - pad} Z`;
    return (_jsxs("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: h, role: "img", "aria-label": `Mood across ${series.length} days, from ${series[0]?.date} to ${series.at(-1)?.date}`, children: [_jsxs("defs", { children: [_jsxs("linearGradient", { id: "moodline", x1: "0", y1: "0", x2: "1", y2: "0", children: [_jsx("stop", { offset: "0", stopColor: "#7db8f0" }), _jsx("stop", { offset: "1", stopColor: "#f5a0c8" })] }), _jsxs("linearGradient", { id: "moodfill", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0", stopColor: "#8b5cf6", stopOpacity: "0.35" }), _jsx("stop", { offset: "1", stopColor: "#8b5cf6", stopOpacity: "0" })] })] }), _jsx("path", { d: area, fill: "url(#moodfill)" }), _jsx("polyline", { points: points.join(' '), fill: "none", stroke: "url(#moodline)", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round" }), series.map((p, i) => (_jsx("circle", { cx: pad + i * step, cy: y(p.score), r: "3", fill: "var(--text)", children: _jsx("title", { children: `${p.date}: ${p.mood}` }) }, p.date)))] }));
}
export function BarList({ rows }) {
    return (_jsx("div", { className: "bars", children: rows.map((r) => (_jsxs("div", { children: [_jsx("span", { children: r.label }), _jsx("span", { className: "track", children: _jsx("span", { className: "fill", style: { width: `${Math.round((r.value / r.max) * 100)}%` } }) }), _jsx("b", { children: r.value })] }, r.label))) }));
}
/** Consistency grid: one square per day, brighter where more was written. */
export function ConsistencyGrid({ data, days = 91 }) {
    const counts = new Map(data.map((d) => [d.date, d.count]));
    const cells = Array.from({ length: days }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (days - 1 - i));
        const key = d.toISOString().slice(0, 10);
        return { key, count: counts.get(key) ?? 0 };
    });
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "grid-days", role: "img", "aria-label": `Writing activity for the last ${days} days`, children: cells.map((c) => (_jsx("i", { "data-w": Math.min(3, c.count), title: `${c.key}: ${c.count} entries` }, c.key))) }), _jsxs("p", { className: "grid-key", children: ["Less ", _jsx("i", { "data-w": "0" }), _jsx("i", { "data-w": "1" }), _jsx("i", { "data-w": "2" }), _jsx("i", { "data-w": "3" }), " More"] })] }));
}
