import {
  CalendarDays,
  ExternalLink,
  History,
  LayoutDashboard,
  Package,
  Rows3,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { app } from '../app';
import { business } from '../lib/business';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { Shell } from './Shell';

/** Ícone de cada tela própria da área do negócio. */
const PAGE_ICONS: Record<string, LucideIcon> = {
  '/painel/pedidos': ShoppingBag,
  '/painel/agenda': CalendarDays,
  '/painel/estoque': Package,
  '/painel/historico': History,
};

/** Moldura da área do negócio: painel, cadastros dos módulos ligados e sair. */
export function AdminLayout({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  return (
    <Shell
      ids={{ root: 'area', header: 'area-header', logo: 'area-logo', nav: 'area-nav' }}
      name={app.name}
      home="/painel"
      signedIn={Boolean(session)}
      links={[
        { to: '/painel', label: 'Painel', icon: LayoutDashboard, end: true },
        ...business.adminPages.map((pg) => ({
          to: pg.path,
          label: pg.title,
          icon: PAGE_ICONS[pg.path] ?? Rows3,
        })),
        ...app.resources.map((r) => ({ to: r.path, label: r.title, icon: Rows3 })),
      ]}
      extra={[{ to: '/', label: 'Ver site', icon: ExternalLink, end: true }]}
      onSignOut={() => void supabase?.auth.signOut()}
    >
      {children}
    </Shell>
  );
}
