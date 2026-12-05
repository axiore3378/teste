import { PackageSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CatalogNotice } from '../components/CatalogNotice';
import { ItemCard } from '../components/ItemCard';
import { business } from '../lib/business';
import { loadCatalog, type CatalogState } from '../lib/catalog';

/** Catálogo completo, agrupado por categoria, com filtro. */
export default function Catalogo() {
  const [state, setState] = useState<CatalogState>({ status: 'carregando' });
  const [categoria, setCategoria] = useState<string>('');
  useEffect(() => {
    void loadCatalog().then(setState);
  }, []);
  const itens =
    state.status === 'ok'
      ? state.itens.filter((i) => !categoria || i.categoria_id === categoria)
      : [];
  return (
    <section
      className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
      data-ab-id="catalogo"
    >
      <div className="flex flex-col gap-2">
        <h1
          className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl"
          data-ab-id="catalogo-titulo"
        >
          {business.catalog.title}
        </h1>
        <p className="max-w-2xl text-lg text-muted" data-ab-id="catalogo-subtitulo">
          Confira tudo o que oferecemos e escolha com calma.
        </p>
      </div>
      <CatalogNotice state={state} />
      {state.status === 'ok' && state.categorias.length > 0 && (
        <div className="flex flex-wrap gap-2" data-ab-id="catalogo-categorias">
          {[{ id: '', nome: 'Tudo' }, ...state.categorias].map((c) => (
            <button
              key={c.id || 'tudo'}
              type="button"
              onClick={() => setCategoria(c.id)}
              aria-pressed={categoria === c.id}
              className={`min-h-10 rounded-full px-4 text-sm font-medium ring-1 transition-colors ${categoria === c.id ? 'bg-brand text-brand-contrast ring-brand' : 'bg-white text-ink/80 ring-line hover:ring-brand/40'}`}
            >
              {c.nome}
            </button>
          ))}
        </div>
      )}
      {state.status === 'ok' &&
        (itens.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 rounded-card border border-dashed border-black/15 bg-white px-6 py-16 text-center"
            data-ab-id="catalogo-vazio"
          >
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <PackageSearch aria-hidden="true" className="size-7" />
            </span>
            <p className="font-display text-lg font-semibold text-ink">
              Nenhum item cadastrado ainda.
            </p>
            <p className="max-w-sm text-sm text-muted">
              Assim que o negócio cadastrar, os itens aparecem aqui com foto e preço.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {itens.map((i) => (
              <ItemCard key={i.id} item={i} />
            ))}
          </div>
        ))}
    </section>
  );
}
