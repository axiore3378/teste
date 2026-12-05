import type { CatalogState } from '../lib/catalog';

/** Estados do catálogo que não são a lista: sem banco ligado, carregando, erro. */
export function CatalogNotice({ state }: { state: CatalogState }) {
  if (state.status === 'sem-banco')
    return (
      <p className="rounded-lg bg-white p-4 text-sm text-ink/70" data-ab-id="catalogo-sem-banco">
        O catálogo aparece aqui quando o banco do site estiver ligado.
      </p>
    );
  if (state.status === 'carregando') return <p className="text-sm text-ink/60">Carregando…</p>;
  if (state.status === 'erro')
    return (
      <p className="rounded-lg bg-white p-4 text-sm text-red-700">
        Não foi possível carregar: {state.message}
      </p>
    );
  return null;
}
