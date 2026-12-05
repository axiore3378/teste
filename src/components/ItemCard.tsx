import { useEffect, useRef } from 'react';
import { brl, type Item } from '../lib/catalog';
import { hasModule } from '../lib/business';
import { useCart } from '../lib/cart';
import { track } from '../lib/metrics';
import { shareLink } from '../lib/whatsapp';
import { WhatsAppButton } from './WhatsAppButton';

/** Um produto ou serviço do catálogo, com preço (e promoção) e botão de WhatsApp. */
export function ItemCard({ item }: { item: Item }) {
  // Conta "item visto" uma vez, quando o cartão aparece na tela.
  const ref = useRef<HTMLElement>(null);
  const cart = useCart();
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          track('item_view', item.nome);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [item.nome]);
  const promo =
    item.preco_promocional !== null && item.preco !== null && item.preco_promocional < item.preco;
  return (
    <article
      ref={ref}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
      data-ab-id="item-card"
    >
      {item.foto_url && (
        <div className="aspect-[4/3] overflow-hidden bg-brand/10">
          <img
            src={item.foto_url}
            alt={item.nome}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            data-ab-id="item-foto"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-display text-lg font-semibold text-ink" data-ab-id="item-nome">
          {item.nome}
        </h3>
        {item.descricao && (
          <p className="text-sm leading-relaxed text-muted" data-ab-id="item-descricao">
            {item.descricao}
          </p>
        )}
        {item.preco !== null && (
          <p className="mt-auto pt-2 text-xl font-bold text-brand" data-ab-id="item-preco">
            {promo ? (
              <>
                <span className="mr-2 text-sm font-normal text-muted line-through">
                  {brl(item.preco)}
                </span>
                {brl(item.preco_promocional as number)}
              </>
            ) : (
              brl(item.preco)
            )}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {hasModule('pedidos') && (
            <button
              type="button"
              onClick={() => cart.add(item)}
              className="inline-flex min-h-10 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-brand-contrast shadow-brand transition hover:brightness-110"
              data-ab-id="item-adicionar"
            >
              Adicionar ao pedido
            </button>
          )}
          <WhatsAppButton item={item.nome} label="Pedir pelo WhatsApp" id="item-whatsapp" />
          <a
            href={shareLink(item.nome)}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-brand underline-offset-4 hover:underline"
            data-ab-id="item-compartilhar"
            onClick={() => track('share', item.nome)}
          >
            Compartilhar
          </a>
        </div>
      </div>
    </article>
  );
}
