import type { ReactNode } from 'react';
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

const site = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;
const area = (page: ReactNode) => (
  <AdminLayout>
    <RequireAuth>
      <RequireTeam>{page}</RequireTeam>
    </RequireAuth>
  </AdminLayout>
);

/** Site público do negócio e, em /painel, a área do negócio (com login). */
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route index element={site(<Inicio />)} />
          {hasModule('catalogo') && <Route path="/catalogo" element={site(<Catalogo />)} />}
          {hasModule('contato') && <Route path="/contato" element={site(<Contato />)} />}
          {hasModule('orcamentos') && <Route path="/orcamento" element={site(<Orcamento />)} />}
          {hasModule('pedidos') && <Route path="/pedido" element={site(<FazerPedido />)} />}
          {hasModule('pedidos') && <Route path="/painel/pedidos" element={area(<Pedidos />)} />}
          {hasModule('agendamentos') && <Route path="/agendar" element={site(<Agendar />)} />}
          {hasModule('agendamentos') && <Route path="/painel/agenda" element={area(<Agenda />)} />}
          {hasModule('estoque') && <Route path="/painel/estoque" element={area(<Estoque />)} />}
          {hasModule('estoque') && <Route path="/painel/historico" element={area(<Historico />)} />}
          <Route
            path="/entrar"
            element={
              <AdminLayout>
                <Entrar />
              </AdminLayout>
            }
          />
          <Route path="/painel" element={area(<Painel />)} />
          {app.resources.map((r) => (
            <Route key={r.path} path={r.path} element={area(<ResourcePage resource={r} />)} />
          ))}
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
