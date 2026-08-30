import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Icon } from '../components/Icon';
import { ErrorNote } from '../components/ErrorNote';
import { useTheme } from '../hooks/useTheme';
import { marks } from '../assets';
export function Settings() {
    const { user, signOutUser } = useAuth();
    const { theme, toggle } = useTheme();
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState(null);
    const [notify, setNotify] = useState(false);
    /** Downloads the caller's own data. The server scopes the export to their uid. */
    const exportData = async () => {
        setExporting(true);
        setError(null);
        try {
            const blob = await api.exportData();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `gemini-journal-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setExporting(false);
        }
    };
    return (_jsxs(_Fragment, { children: [_jsx("header", { className: "page-head", children: _jsxs("div", { children: [_jsx("h1", { children: "Settings" }), _jsx("p", { children: "Your profile, how the app looks, and what happens to your data." })] }) }), _jsxs("div", { className: "settings", children: [_jsxs("section", { className: "panel", children: [_jsx("h2", { className: "sec", children: "Profile" }), _jsxs("div", { className: "me me--lg", children: [user?.photoURL
                                        ? _jsx("img", { className: "avatar", src: user.photoURL, alt: "", width: 52, height: 52, referrerPolicy: "no-referrer" })
                                        : _jsx("span", { className: "avatar avatar--fallback", "aria-hidden": "true", children: (user?.displayName ?? '?').charAt(0).toUpperCase() }), _jsxs("span", { className: "me__text", children: [user?.displayName ?? 'Signed in', _jsx("small", { children: user?.email })] })] }), _jsx("p", { className: "muted", children: "Your name and photo come from your Google account. Change them there and they update here." })] }), _jsxs("section", { className: "panel", children: [_jsx("h2", { className: "sec", children: "Appearance" }), _jsxs("div", { className: "setting-row", children: [_jsxs("span", { children: ["Theme", _jsx("small", { children: theme === 'dark' ? 'Dark' : 'Light' })] }), _jsxs("button", { type: "button", className: "btn btn--ghost", onClick: toggle, children: [_jsx(Icon, { name: theme === 'dark' ? 'sun' : 'moon', size: 16 }), "Switch to ", theme === 'dark' ? 'light' : 'dark'] })] })] }), _jsxs("section", { className: "panel", children: [_jsx("h2", { className: "sec", children: "Notifications" }), _jsxs("div", { className: "setting-row", children: [_jsxs("span", { children: ["Daily writing reminder", _jsx("small", { children: "A nudge at your usual writing time." })] }), _jsxs("label", { className: "switch", children: [_jsx("input", { type: "checkbox", checked: notify, onChange: (e) => setNotify(e.target.checked) }), _jsx("span", { "aria-hidden": "true" }), _jsx("span", { className: "sr-only", children: "Enable daily writing reminder" })] })] }), notify && (_jsx("p", { className: "muted", children: "Reminders are stored as a preference only. Scheduled delivery needs a Cloud Scheduler job, which is not part of this deployment." }))] }), _jsxs("section", { className: "panel", children: [_jsxs("h2", { className: "sec", children: [_jsx("img", { src: marks.privacyShield, alt: "", width: 18, height: 14 }), "Privacy"] }), _jsxs("ul", { className: "bullets", children: [_jsx("li", { children: "Entries are stored under your account and readable only by you." }), _jsx("li", { children: "Firestore rules reject any read or write to another account, and the API checks it again." }), _jsx("li", { children: "Your writing is never used to train a model." }), _jsx("li", { children: "Conversations are sent to Gemini to generate replies and summaries, and nothing else." })] })] }), _jsxs("section", { className: "panel", children: [_jsx("h2", { className: "sec", children: "Account" }), error && _jsx(ErrorNote, { message: error }), _jsxs("div", { className: "setting-row", children: [_jsxs("span", { children: ["Export your data", _jsx("small", { children: "Every entry, conversation and goal as JSON." })] }), _jsxs("button", { type: "button", className: "btn btn--ghost", onClick: () => void exportData(), disabled: exporting, children: [_jsx(Icon, { name: "download", size: 16 }), " ", exporting ? 'Preparing…' : 'Export'] })] }), _jsxs("div", { className: "setting-row", children: [_jsxs("span", { children: ["Sign out", _jsx("small", { children: "You will need to sign in again to read your journal." })] }), _jsxs("button", { type: "button", className: "btn btn--ghost", onClick: () => void signOutUser(), children: [_jsx(Icon, { name: "logout", size: 16 }), " Log out"] })] })] })] })] }));
}
