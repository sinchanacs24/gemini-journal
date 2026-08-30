import { jsx as _jsx } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
export function NotFound() {
    return (_jsx(EmptyState, { kind: "results", title: "That page does not exist.", body: "The link may be old, or the entry may have been deleted.", action: _jsx(Link, { className: "btn", to: "/", children: "Back to home" }) }));
}
