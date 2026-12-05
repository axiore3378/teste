import { LayoutDashboard, Rows3 } from 'lucide-react';
import type { ReactNode } from 'react';
import { app } from '../app';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { Shell } from './Shell';

/** Moldura do sistema: nome, menu dos cadastros e botão de sair. */
export function Layout({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  return (
    <Shell
      ids={{ root: 'app', header: 'header', logo: 'header-logo', nav: 'header-nav' }}
      name={app.name}
      home="/"
      signedIn={Boolean(session)}
      links={[
        { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
        ...app.resources.map((r) => ({ to: r.path, label: r.title, icon: Rows3 })),
      ]}
      onSignOut={() => void supabase?.auth.signOut()}
    >
      {children}
    </Shell>
  );
}
