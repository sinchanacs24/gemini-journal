import { useCallback, useEffect, useRef, useState } from 'react';
/**
 * Runs an async loader and tracks loading/error state. Results from a stale
 * request are discarded, so fast filter changes cannot render older data.
 */
export function useAsync(loader, deps = []) {
    const [state, setState] = useState({ data: null, loading: true, error: null });
    const runId = useRef(0);
    const run = useCallback(async () => {
        const id = ++runId.current;
        setState((s) => ({ ...s, loading: true, error: null }));
        try {
            const data = await loader();
            if (id === runId.current)
                setState({ data, loading: false, error: null });
        }
        catch (err) {
            if (id === runId.current) {
                setState({ data: null, loading: false, error: err.message });
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
    useEffect(() => { void run(); }, [run]);
    return { ...state, reload: run, setData: (d) => setState({ data: d, loading: false, error: null }) };
}
