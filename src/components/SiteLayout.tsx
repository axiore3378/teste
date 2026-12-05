import { Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { track } from '../lib/metrics';
import { business, hasModule } from '../lib/business';
import { useCart } from '../lib/cart';
import { BrandMark } from './BrandMark';
import { WhatsAppButton } from './WhatsAppButton';

const desktopLink = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2 transition-colors duration-200 ${
    isActive ? 'bg-brand/10 text-brand' : 'text-ink/70 hover:bg-black/5 hover:text-ink'
  }`;

const mobileLink = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center rounded-xl px-4 text-base font-medium transition-colors ${
    isActive ? 'bg-brand/10 text-brand' : 'text-ink hover:bg-black/5'
  }`;

/** Moldura do site público: marca, menu (com menu de celular), conteúdo e rodapé com contato. */
export function SiteLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const cart = useCart();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    track('visit');
    setOpen(false);
  }, [location.pathname]);

  const items = [
    { to: '/', label: 'Início', end: true, show: true },
    { to: '/catalogo', label: business.catalog.title, show: hasModule('catalogo') },
    { to: '/agendar', label: 'Agendar', show: hasModule('agendamentos') },
    {
      to: '/pedido',
      label: `Meu pedido${cart.count > 0 ? ` (${cart.count})` : ''}`,
      show: hasModule('pedidos'),
    },
    { to: '/orcamento', label: 'Pedir orçamento', show: hasModule('orcamentos') },
    { to: '/contato', label: 'Contato', show: hasModule('contato') },
  ].filter((i) => i.show);
  const { phone, email, address } = business.contact;

  return (
    <div className="flex min-h-screen flex-col" data-ab-id="site">
      <header
        className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md"
        data-ab-id="site-header"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <NavLink
            to="/"
            className="font-display text-lg font-bold tracking-tight text-brand"
            data-ab-id="site-logo"
          >
            <BrandMark name={business.name} />
          </NavLink>
          <nav
            className="hidden items-center gap-1 text-sm font-medium md:flex"
            aria-label="Menu principal"
            data-ab-id="site-nav"
          >
            {items.map((i) => (
              <NavLink key={i.to} to={i.to} end={i.end} className={desktopLink}>
                {i.label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-black/5 md:hidden"
            aria-expanded={open}
            aria-controls="site-menu-celular"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setOpen((v) => !v)}
            data-ab-id="site-menu-botao"
          >
            {open ? (
              <X aria-hidden="true" className="size-6" />
            ) : (
              <Menu aria-hidden="true" className="size-6" />
            )}
          </button>
        </div>
        {open && (
          <nav
            id="site-menu-celular"
            aria-label="Menu principal"
            className="border-t border-line bg-white px-4 pt-2 pb-4 shadow-lift md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {items.map((i) => (
                <li key={i.to}>
                  <NavLink to={i.to} end={i.end} className={mobileLink}>
                    {i.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line bg-white" data-ab-id="site-footer">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr] lg:px-8">
          <div className="flex flex-col items-start gap-4" data-ab-id="site-footer-marca">
            <span className="font-display text-xl font-bold tracking-tight text-brand">
              <BrandMark name={business.name} />
            </span>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {business.home.subheadline}
            </p>
            <WhatsAppButton id="site-footer-whatsapp" />
          </div>
          {(phone || email || address) && (
            <ul className="flex flex-col gap-3 text-sm text-muted" data-ab-id="site-footer-contato">
              {phone && (
                <li className="flex items-center gap-2">
                  <Phone aria-hidden="true" className="size-4 shrink-0 text-brand" />
                  <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="hover:text-brand">
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li className="flex items-center gap-2">
                  <Mail aria-hidden="true" className="size-4 shrink-0 text-brand" />
                  <a href={`mailto:${email}`} className="hover:text-brand">
                    {email}
                  </a>
                </li>
              )}
              {address && (
                <li className="flex items-start gap-2">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
                  <span>{address}</span>
                </li>
              )}
            </ul>
          )}
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <span data-ab-id="site-footer-nome">
              © {new Date().getFullYear()} {business.name}
            </span>
            <NavLink to="/painel" className="hover:text-brand" data-ab-id="site-footer-area">
              Área do negócio
            </NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
