import { jsx as _jsx } from "react/jsx-runtime";
import { LayoutDashboard, Rows3 } from 'lucide-react';
import { app } from '../app';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { Shell } from './Shell';
/** Moldura do sistema: nome, menu dos cadastros e botão de sair. */
export function Layout({ children }) {
    const { session } = useAuth();
    return (_jsx(Shell, { ids: { root: 'app', header: 'header', logo: 'header-logo', nav: 'header-nav' }, name: app.name, home: "/", signedIn: Boolean(session), links: [
            { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
            ...app.resources.map((r) => ({ to: r.path, label: r.title, icon: Rows3 })),
        ], onSignOut: () => void supabase?.auth.signOut(), children: children }));
}
//# sourceMappingURL=Layout.js.map