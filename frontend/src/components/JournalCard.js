import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Art } from './Art';
import { Icon } from './Icon';
import { coverFor } from '../assets';
import { shortDate, timeOnly, titleCase } from '../utils/format';
import { MOOD_LABEL } from '../types';
export function JournalCard({ entry, onToggleFavorite }) {
    return (_jsxs("article", { className: "card", children: [_jsxs(Link, { to: `/entries/${entry.id}`, className: "card__cover", "aria-label": `Open ${entry.title}`, children: [_jsx(Art, { art: coverFor(entry), className: "card__art", width: 800, height: 520 }), _jsx("span", { className: "chip chip--onart", children: titleCase(entry.category) })] }), _jsxs("div", { className: "card__body", children: [_jsxs("div", { className: "card__title-row", children: [_jsx("h3", { children: _jsx(Link, { to: `/entries/${entry.id}`, children: entry.title }) }), onToggleFavorite && (_jsx("button", { type: "button", className: `icon-btn ${entry.favorite ? 'is-on' : ''}`, "aria-pressed": entry.favorite, "aria-label": entry.favorite ? 'Remove from favourites' : 'Add to favourites', onClick: () => onToggleFavorite(entry), children: _jsx(Icon, { name: "star", size: 16 }) }))] }), _jsx("p", { children: entry.summary || 'No summary yet.' }), _jsxs("div", { className: "card__meta", children: [_jsxs("time", { dateTime: entry.createdAt, children: [shortDate(entry.createdAt), " \u00B7 ", timeOnly(entry.createdAt)] }), _jsx("span", { className: "chip chip--mood", children: MOOD_LABEL[entry.mood] })] })] })] }));
}
