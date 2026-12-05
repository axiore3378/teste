import { supabase } from './supabase';

export interface Item {
  id: string;
  nome: string;
  tipo: string;
  descricao: string | null;
  preco: number | null;
  preco_promocional: number | null;
  foto_url: string | null;
  categoria_id: string | null;
  destaque: boolean;
}
export interface Categoria {
  id: string;
  nome: string;
  ordem: number;
}

export type CatalogState =
  | { status: 'sem-banco' }
  | { status: 'carregando' }
  | { status: 'erro'; message: string }
  | { status: 'ok'; itens: Item[]; categorias: Categoria[] };

/** Lê o catálogo do banco do negócio (só itens ativos; leitura pública pela RLS). */
export async function loadCatalog(onlyHighlights = false): Promise<CatalogState> {
  if (!supabase) return { status: 'sem-banco' };
  let itens = supabase
    .from('itens')
    .select('id, nome, tipo, descricao, preco, preco_promocional, foto_url, categoria_id, destaque')
    .eq('ativo', true)
    .order('nome');
  if (onlyHighlights) itens = itens.eq('destaque', true).limit(6);
  const [i, c] = await Promise.all([
    itens,
    supabase.from('categorias').select('id, nome, ordem').order('ordem'),
  ]);
  if (i.error || c.error)
    return { status: 'erro', message: (i.error ?? c.error)?.message ?? 'Erro ao carregar' };
  // Preços em numeric podem chegar como texto ("199.9"): aqui sempre viram número.
  const num = (v: unknown) => (v === null || v === undefined || v === '' ? null : Number(v));
  const lista = ((i.data ?? []) as Item[]).map((it) => ({
    ...it,
    preco: num(it.preco),
    preco_promocional: num(it.preco_promocional),
  }));
  return { status: 'ok', itens: lista, categorias: (c.data ?? []) as Categoria[] };
}

export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
