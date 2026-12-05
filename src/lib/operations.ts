import { hasModule } from './business';
import { supabase } from './supabase';

/**
 * O que acontece quando a situação de um pedido muda (com o Estoque ligado):
 * confirmar baixa o estoque uma única vez; cancelar um pedido que já tinha
 * baixado devolve os itens. Tudo fica nos movimentos, com quem fez.
 */
export async function onPedidoStatus(
  pedido: { id: string; status: string },
  status: string,
  itens: Array<{ item_id: string | null; quantidade: number }>,
): Promise<void> {
  if (!supabase || !hasModule('estoque') || status === pedido.status) return;
  const existentes = await supabase
    .from('movimentos')
    .select('tipo, quantidade')
    .eq('pedido_id', pedido.id);
  if (existentes.error) throw new Error(existentes.error.message);
  const saldo = ((existentes.data ?? []) as Array<{ tipo: string; quantidade: number }>).reduce(
    (s, m) => s + (m.tipo === 'saida' ? m.quantidade : -m.quantidade),
    0,
  );
  const comItem = itens.filter((i): i is { item_id: string; quantidade: number } =>
    Boolean(i.item_id),
  );
  if (status === 'confirmado' && saldo === 0) {
    const r = await supabase.from('movimentos').insert(
      comItem.map((i) => ({
        item_id: i.item_id,
        tipo: 'saida',
        quantidade: i.quantidade,
        motivo: 'Pedido confirmado',
        pedido_id: pedido.id,
      })),
    );
    if (r.error) throw new Error(r.error.message);
  }
  if (status === 'cancelado' && saldo > 0) {
    const r = await supabase.from('movimentos').insert(
      comItem.map((i) => ({
        item_id: i.item_id,
        tipo: 'entrada',
        quantidade: i.quantidade,
        motivo: 'Pedido cancelado (devolução)',
        pedido_id: pedido.id,
      })),
    );
    if (r.error) throw new Error(r.error.message);
  }
}
