import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export interface ShellLink {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

interface ShellProps {
  /** data-ab-id da moldura (os mesmos de antes, para o editor visual). */
  ids: { root: string; header: string; logo: string; nav: string };
  name: string;
  home: string;
  /** Com login: menu lateral; sem login: só a barra do topo. */
  signedIn: boolean;
  links: ShellLink[];
  /** Links que aparecem com ou sem login (ex.: "Ver site"). */
  extra?: ShellLink[];
  onSignOut: () => void;
  children: ReactNode;
}

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150 ${
    isActive
      ? 'bg-brand text-brand-contrast shadow-brand'
      : 'text-ink/75 hover:bg-black/5 hover:text-ink'
  }`;

function NavItems({ links }: { links: ShellLink[] }) {
  return (
    <>
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={itemClass}>
          <Icon aria-hidden="true" className="size-[18px] shrink-0" />
          {label}
        </NavLink>
      ))}
    </>
  );
}

function SignOut({ onSignOut }: { onSignOut: () => void }) {
  return (
    <button
      type="button"
      onClick={onSignOut}
      className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink/75 transition-colors hover:bg-red-50 hover:text-red-700"
    >
      <LogOut aria-hidden="true" className="size-[18px]" />
      Sair
    </button>
  );
}

/**
 * Moldura de produto moderno: menu lateral fixo no computador, barra no topo com
 * menu que abre no celular e área de conteúdo com fundo suave.
 */
export function Shell({
  ids,
  name,
  home,
  signedIn,
  links,
  extra = [],
  onSignOut,
  children,
}: ShellProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  const brand = (
    <NavLink
      to={home}
      className="font-display text-lg font-bold tracking-tight text-brand"
      data-ab-id={ids.logo}
    >
      <BrandMark name={name} />
    </NavLink>
  );

  if (!signedIn) {
    return (
      <div className="flex min-h-screen flex-col bg-surface" data-ab-id={ids.root}>
        <header className="border-b border-line bg-white" data-ab-id={ids.header}>
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            {brand}
            {extra.length > 0 && (
              <nav className="flex items-center gap-1" data-ab-id={ids.nav}>
                <NavItems links={extra} />
              </nav>
            )}
          </div>
        </header>
        <div className="flex-1">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[16rem_1fr]" data-ab-id={ids.root}>
      <div className="hidden border-r border-line bg-white lg:block">
        <aside className="sticky top-0 flex h-screen flex-col" data-ab-id={ids.header}>
          <div className="flex h-16 items-center px-5">{brand}</div>
          <nav
            className="flex min-h-0 flex-1 flex-col"
            aria-label="Menu do sistema"
            data-ab-id={ids.nav}
          >
            <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
              <NavItems links={[...links, ...extra]} />
            </div>
            <div className="border-t border-line p-3">
              <SignOut onSignOut={onSignOut} />
            </div>
          </nav>
        </aside>
      </div>

      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between gap-4 px-4">
          {brand}
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-black/5"
            aria-expanded={open}
            aria-controls={`${ids.root}-menu-celular`}
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setOpen((v) => !v)}
            data-ab-id={`${ids.header}-menu-botao`}
          >
            {open ? (
              <X aria-hidden="true" className="size-6" />
            ) : (
              <Menu aria-hidden="true" className="size-6" />
            )}
          </button>
        </div>
        {open && (
          <div
            id={`${ids.root}-menu-celular`}
            className="border-t border-line bg-white p-3 shadow-lift"
          >
            <nav className="flex flex-col gap-1" aria-label="Menu do sistema">
              <NavItems links={[...links, ...extra]} />
              <div className="mt-2 border-t border-line pt-2">
                <SignOut onSignOut={onSignOut} />
              </div>
            </nav>
          </div>
        )}
      </header>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
