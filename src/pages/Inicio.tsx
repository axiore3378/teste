import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CampaignBanner } from '../components/CampaignBanner';
import { CatalogNotice } from '../components/CatalogNotice';
import { ItemCard } from '../components/ItemCard';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business, hasModule } from '../lib/business';
import { loadCatalog, type CatalogState } from '../lib/catalog';

/** Passos do "como funciona", só com o que o negócio realmente oferece. */
function passos(): Array<{ icon: LucideIcon; titulo: string; texto: string }> {
  const lista: Array<{ icon: LucideIcon; titulo: string; texto: string }> = [];
  if (hasModule('catalogo'))
    lista.push({
      icon: Store,
      titulo: `Veja ${business.catalog.title.toLowerCase()}`,
      texto: 'Preços claros e tudo explicado, sem precisar perguntar.',
    });
  if (hasModule('agendamentos'))
    lista.push({
      icon: CalendarDays,
      titulo: 'Escolha o seu horário',
      texto: 'Agende pelo site em poucos passos, quando for melhor para você.',
    });
  if (hasModule('pedidos'))
    lista.push({
      icon: ShoppingBag,
      titulo: 'Monte o seu pedido',
      texto: 'Adicione os itens e envie. A gente confirma com você.',
    });
  if (business.contact.whatsapp)
    lista.push({
      icon: MessageCircle,
      titulo: 'Fale pelo WhatsApp',
      texto: 'Tire dúvidas e combine os detalhes direto com a gente.',
    });
  return lista;
}

/** Página inicial: apresentação, chamada principal, destaques do catálogo e como funciona. */
export default function Inicio() {
  const [destaques, setDestaques] = useState<CatalogState>({ status: 'carregando' });
  useEffect(() => {
    if (hasModule('catalogo')) void loadCatalog(true).then(setDestaques);
  }, []);
  const { address, hours } = business.contact;
  const comoFunciona = passos();
  return (
    <>
      <section
        className="relative isolate overflow-hidden bg-brand text-brand-contrast"
        data-ab-id="inicio-hero"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-br from-brand via-brand to-accent/50"
        />
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-24 -z-10 size-[28rem] rounded-full bg-accent/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-24 -z-10 size-[24rem] rounded-full bg-white/10 blur-3xl"
        />
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <h1
            className="max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
            data-ab-id="inicio-titulo"
          >
            {business.home.headline}
          </h1>
          <p
            className="max-w-2xl text-lg leading-relaxed opacity-90 sm:text-xl"
            data-ab-id="inicio-subtitulo"
          >
            {business.home.subheadline}
          </p>
          <div className="flex flex-wrap gap-3">
            {hasModule('catalogo') && (
              <Link
                to="/catalogo"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-6 font-semibold text-black shadow-lift transition hover:-translate-y-0.5 hover:brightness-105"
                data-ab-id="inicio-cta"
              >
                {business.home.cta}
                <ArrowRight aria-hidden="true" className="size-5" />
              </Link>
            )}
            <WhatsAppButton id="inicio-whatsapp" />
          </div>
          {(address || hours) && (
            <ul
              className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm opacity-90"
              data-ab-id="inicio-infos"
            >
              {hours && (
                <li className="inline-flex items-center gap-2">
                  <Clock aria-hidden="true" className="size-4" />
                  {hours}
                </li>
              )}
              {address && (
                <li className="inline-flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-4" />
                  {address}
                </li>
              )}
            </ul>
          )}
        </div>
      </section>
      <CampaignBanner />
      {hasModule('catalogo') && (
        <section
          className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:px-8 text-[#1b3a66]"
          data-ab-id="inicio-destaques"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              data-ab-id="inicio-destaques-titulo"
            >
              Destaques
            </h2>
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              data-ab-id="inicio-ver-tudo"
            >
              Ver tudo
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <CatalogNotice state={destaques} />
          {destaques.status === 'ok' &&
            (destaques.itens.length === 0 ? (
              <p className="rounded-card border border-dashed border-black/15 bg-white px-6 py-10 text-center text-sm text-muted">
                Marque itens como destaque na área do negócio para aparecerem aqui.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destaques.itens.map((i) => (
                  <ItemCard key={i.id} item={i} />
                ))}
              </div>
            ))}
        </section>
      )}
      {comoFunciona.length > 1 && (
        <section className="border-y border-line bg-white" data-ab-id="inicio-como-funciona">
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <h2
              className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              data-ab-id="inicio-como-funciona-titulo"
            >
              Como funciona
            </h2>
            <ol
              className={`grid gap-6 sm:grid-cols-2 ${comoFunciona.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}
            >
              {comoFunciona.map((p, n) => (
                <li
                  key={p.titulo}
                  className="flex flex-col gap-3 rounded-card border border-line bg-surface/60 p-6"
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <p.icon aria-hidden="true" className="size-6" />
                    </span>
                    <span className="text-sm font-semibold text-muted">Passo {n + 1}</span>
                  </span>
                  <span className="font-display text-lg font-semibold text-ink">{p.titulo}</span>
                  <span className="text-sm leading-relaxed text-muted">{p.texto}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </>
  );
}
