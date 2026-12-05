import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from './BrandMark';
const itemClass = ({ isActive }) => `flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150 ${isActive
    ? 'bg-brand text-brand-contrast shadow-brand'
    : 'text-ink/75 hover:bg-black/5 hover:text-ink'}`;
function NavItems({ links }) {
    return (_jsx(_Fragment, { children: links.map(({ to, label, icon: Icon, end }) => (_jsxs(NavLink, { to: to, end: end, className: itemClass, children: [_jsx(Icon, { "aria-hidden": "true", className: "size-[18px] shrink-0" }), label] }, to))) }));
}
function SignOut({ onSignOut }) {
    return (_jsxs("button", { type: "button", onClick: onSignOut, className: "flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink/75 transition-colors hover:bg-red-50 hover:text-red-700", children: [_jsx(LogOut, { "aria-hidden": "true", className: "size-[18px]" }), "Sair"] }));
}
/**
 * Moldura de produto moderno: menu lateral fixo no computador, barra no topo com
 * menu que abre no celular e área de conteúdo com fundo suave.
 */
export function Shell({ ids, name, home, signedIn, links, extra = [], onSignOut, children, }) {
    const [open, setOpen] = useState(false);
    const location = useLocation();
    useEffect(() => setOpen(false), [location.pathname]);
    const brand = (_jsx(NavLink, { to: home, className: "font-display text-lg font-bold tracking-tight text-brand", "data-ab-id": ids.logo, children: _jsx(BrandMark, { name: name }) }));
    if (!signedIn) {
        return (_jsxs("div", { className: "flex min-h-screen flex-col bg-surface", "data-ab-id": ids.root, children: [_jsx("header", { className: "border-b border-line bg-white", "data-ab-id": ids.header, children: _jsxs("div", { className: "mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6", children: [brand, extra.length > 0 && (_jsx("nav", { className: "flex items-center gap-1", "data-ab-id": ids.nav, children: _jsx(NavItems, { links: extra }) }))] }) }), _jsx("div", { className: "flex-1", children: children })] }));
    }
    return (_jsxs("div", { className: "min-h-screen bg-surface lg:grid lg:grid-cols-[16rem_1fr]", "data-ab-id": ids.root, children: [_jsx("div", { className: "hidden border-r border-line bg-white lg:block", children: _jsxs("aside", { className: "sticky top-0 flex h-screen flex-col", "data-ab-id": ids.header, children: [_jsx("div", { className: "flex h-16 items-center px-5", children: brand }), _jsxs("nav", { className: "flex min-h-0 flex-1 flex-col", "aria-label": "Menu do sistema", "data-ab-id": ids.nav, children: [_jsx("div", { className: "flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4", children: _jsx(NavItems, { links: [...links, ...extra] }) }), _jsx("div", { className: "border-t border-line p-3", children: _jsx(SignOut, { onSignOut: onSignOut }) })] })] }) }), _jsxs("header", { className: "sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-md lg:hidden", children: [_jsxs("div", { className: "flex h-16 items-center justify-between gap-4 px-4", children: [brand, _jsx("button", { type: "button", className: "inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-black/5", "aria-expanded": open, "aria-controls": `${ids.root}-menu-celular`, "aria-label": open ? 'Fechar menu' : 'Abrir menu', onClick: () => setOpen((v) => !v), "data-ab-id": `${ids.header}-menu-botao`, children: open ? (_jsx(X, { "aria-hidden": "true", className: "size-6" })) : (_jsx(Menu, { "aria-hidden": "true", className: "size-6" })) })] }), open && (_jsx("div", { id: `${ids.root}-menu-celular`, className: "border-t border-line bg-white p-3 shadow-lift", children: _jsxs("nav", { className: "flex flex-col gap-1", "aria-label": "Menu do sistema", children: [_jsx(NavItems, { links: [...links, ...extra] }), _jsx("div", { className: "mt-2 border-t border-line pt-2", children: _jsx(SignOut, { onSignOut: onSignOut }) })] }) }))] }), _jsx("div", { className: "min-w-0", children: children })] }));
}
//# sourceMappingURL=Shell.js.map