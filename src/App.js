import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Route, Routes } from 'react-router-dom';
import { app } from './app';
import { AdminLayout } from './components/AdminLayout';
import { ResourcePage } from './components/ResourcePage';
import { SiteLayout } from './components/SiteLayout';
import { hasModule } from './lib/business';
import { AuthProvider, RequireAuth } from './lib/auth';
import { RequireTeam } from './lib/team';
import { CartProvider } from './lib/cart';
import FazerPedido from './pages/FazerPedido';
import Pedidos from './pages/Pedidos';
import Agendar from './pages/Agendar';
import Agenda from './pages/Agenda';
import Estoque from './pages/Estoque';
import Historico from './pages/Historico';
import Catalogo from './pages/Catalogo';
import Contato from './pages/Contato';
import Entrar from './pages/Entrar';
import Inicio from './pages/Inicio';
import Orcamento from './pages/Orcamento';
import Painel from './pages/Painel';
const site = (page) => _jsx(SiteLayout, { children: page });
const area = (page) => (_jsx(AdminLayout, { children: _jsx(RequireAuth, { children: _jsx(RequireTeam, { children: page }) }) }));
/** Site público do negócio e, em /painel, a área do negócio (com login). */
export default function App() {
    return (_jsx(AuthProvider, { children: _jsx(CartProvider, { children: _jsxs(Routes, { children: [_jsx(Route, { index: true, element: site(_jsx(Inicio, {})) }), hasModule('catalogo') && _jsx(Route, { path: "/catalogo", element: site(_jsx(Catalogo, {})) }), hasModule('contato') && _jsx(Route, { path: "/contato", element: site(_jsx(Contato, {})) }), hasModule('orcamentos') && _jsx(Route, { path: "/orcamento", element: site(_jsx(Orcamento, {})) }), hasModule('pedidos') && _jsx(Route, { path: "/pedido", element: site(_jsx(FazerPedido, {})) }), hasModule('pedidos') && _jsx(Route, { path: "/painel/pedidos", element: area(_jsx(Pedidos, {})) }), hasModule('agendamentos') && _jsx(Route, { path: "/agendar", element: site(_jsx(Agendar, {})) }), hasModule('agendamentos') && _jsx(Route, { path: "/painel/agenda", element: area(_jsx(Agenda, {})) }), hasModule('estoque') && _jsx(Route, { path: "/painel/estoque", element: area(_jsx(Estoque, {})) }), hasModule('estoque') && _jsx(Route, { path: "/painel/historico", element: area(_jsx(Historico, {})) }), _jsx(Route, { path: "/entrar", element: _jsx(AdminLayout, { children: _jsx(Entrar, {}) }) }), _jsx(Route, { path: "/painel", element: area(_jsx(Painel, {})) }), app.resources.map((r) => (_jsx(Route, { path: r.path, element: area(_jsx(ResourcePage, { resource: r })) }, r.path)))] }) }) }));
}
//# sourceMappingURL=App.js.map