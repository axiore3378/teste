export interface Movimento {
  item_id: string;
  tipo: string;
  quantidade: number;
}
export interface SaldoItem {
  id: string;
  nome: string;
  saldo: number;
  minimo: number;
  abaixo: boolean;
}

/** Saldo = entradas − saídas; alerta quando fica abaixo do mínimo. */
export function saldos(
  itens: Array<{ id: string; nome: string }>,
  movimentos: Movimento[],
  minimos: Array<{ item_id: string; minimo: number }>,
): SaldoItem[] {
  return itens
    .map((i) => {
      const saldo = movimentos
        .filter((m) => m.item_id === i.id)
        .reduce((s, m) => s + (m.tipo === 'entrada' ? 1 : -1) * Number(m.quantidade), 0);
      const minimo = Number(minimos.find((m) => m.item_id === i.id)?.minimo ?? 0);
      return { id: i.id, nome: i.nome, saldo, minimo, abaixo: saldo < minimo };
    })
    .sort((a, b) => Number(b.abaixo) - Number(a.abaixo) || a.nome.localeCompare(b.nome));
}
