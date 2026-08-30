import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, } from 'firebase/auth';
import { firebaseConfigured, getFirebaseAuth, googleProvider } from '../lib/firebase';
import { setTokenProvider } from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        const auth = getFirebaseAuth();
        if (!auth) {
            setLoading(false);
            return;
        }
        // Every API call asks for a fresh ID token; the SDK refreshes it as needed.
        setTokenProvider(async () => auth.currentUser?.getIdToken() ?? null);
        return onAuthStateChanged(auth, (u) => {
            setUser(u);
            setLoading(false);
        });
    }, []);
    const signIn = useCallback(async () => {
        const auth = getFirebaseAuth();
        if (!auth) {
            setError('Firebase is not configured. Check your .env file.');
            return;
        }
        setError(null);
        try {
            await signInWithPopup(auth, googleProvider);
        }
        catch (err) {
            const code = err.code ?? '';
            if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request')
                return;
            setError(code === 'auth/unauthorized-domain'
                ? 'This domain is not authorised in Firebase Authentication settings.'
                : 'Sign-in did not complete. Try again.');
        }
    }, []);
    const signOutUser = useCallback(async () => {
        const auth = getFirebaseAuth();
        if (auth)
            await signOut(auth);
    }, []);
    const value = useMemo(() => ({ user, loading, configured: firebaseConfigured, error, signIn, signOutUser }), [user, loading, error, signIn, signOutUser]);
    return _jsx(AuthContext.Provider, { value: value, children: children });
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
