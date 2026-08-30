const BASE = import.meta.env.VITE_API_BASE_URL ?? '';
let getToken = async () => null;
/** Wired up by AuthProvider so every request carries a fresh Firebase ID token. */
export function setTokenProvider(fn) { getToken = fn; }
export class ApiError extends Error {
    status;
    code;
    constructor(status, message, code = 'error') {
        super(message);
        this.status = status;
        this.code = code;
        this.name = 'ApiError';
    }
}
async function call(path, init = {}) {
    const token = await getToken();
    if (!token)
        throw new ApiError(401, 'Sign in to continue.', 'unauthorized');
    const res = await fetch(`${BASE}/api${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            ...(init.headers ?? {}),
        },
    });
    if (res.status === 204)
        return undefined;
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
        const err = body.error;
        throw new ApiError(res.status, err?.message ?? 'Something went wrong.', err?.code ?? 'error');
    }
    return body;
}
const json = (method, body) => ({
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
export const api = {
    me: () => call('/account/me'),
    listJournals: (query = {}) => {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(query)) {
            if (v !== undefined && v !== '' && v !== false)
                params.set(k, String(v));
        }
        const qs = params.toString();
        return call(`/journals${qs ? `?${qs}` : ''}`);
    },
    getJournal: (id) => call(`/journals/${id}`),
    createJournal: (entry) => call('/journals', json('POST', entry)),
    updateJournal: (id, patch) => call(`/journals/${id}`, json('PATCH', patch)),
    deleteJournal: (id) => call(`/journals/${id}`, json('DELETE')),
    listConversations: () => call('/conversations'),
    getConversation: (id) => call(`/conversations/${id}`),
    startConversation: (message) => call('/conversations', json('POST', { message })),
    sendMessage: (id, message) => call(`/conversations/${id}/messages`, json('POST', { message })),
    summarise: (id) => call(`/conversations/${id}/summary`, json('POST')),
    deleteConversation: (id) => call(`/conversations/${id}`, json('DELETE')),
    stats: () => call('/insights/stats'),
    insights: (days = 30) => call(`/insights?days=${days}`),
    reflection: (days = 30) => call(`/insights/reflection?days=${days}`, json('POST')),
    listGoals: () => call('/goals'),
    createGoal: (goal) => call('/goals', json('POST', goal)),
    updateGoal: (id, patch) => call(`/goals/${id}`, json('PATCH', patch)),
    deleteGoal: (id) => call(`/goals/${id}`, json('DELETE')),
    /** Downloads the caller's own data. The server scopes it to their uid. */
    async exportData() {
        const token = await getToken();
        if (!token)
            throw new ApiError(401, 'Sign in to continue.');
        const res = await fetch(`${BASE}/api/account/export`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok)
            throw new ApiError(res.status, 'Export failed. Try again.');
        return res.blob();
    },
};
