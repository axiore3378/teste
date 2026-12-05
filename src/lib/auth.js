import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { supabase } from './supabase';
const AuthContext = createContext({ session: null, loading: true });
/** Sessão do usuário do sistema (login do Supabase Auth do próprio cliente). */
export function AuthProvider({ children }) {
    const [state, setState] = useState({ session: null, loading: true });
    useEffect(() => {
        if (!supabase) {
            setState({ session: null, loading: false });
            return;
        }
        void supabase.auth
            .getSession()
            .then(({ data }) => setState({ session: data.session, loading: false }));
        const { data } = supabase.auth.onAuthStateChange((_e, session) => setState({ session, loading: false }));
        return () => data.subscription.unsubscribe();
    }, []);
    return _jsx(AuthContext.Provider, { value: state, children: children });
}
export const useAuth = () => useContext(AuthContext);
/** Só deixa passar quem está logado; os outros vão para /entrar. */
export function RequireAuth({ children }) {
    const { session, loading } = useAuth();
    const location = useLocation();
    if (loading)
        return _jsx("p", { className: "p-6 text-ink/70", children: "Carregando\u2026" });
    if (!session)
        return _jsx(Navigate, { to: "/entrar", replace: true, state: { from: location.pathname } });
    return _jsx(_Fragment, { children: children });
}
//# sourceMappingURL=auth.js.map