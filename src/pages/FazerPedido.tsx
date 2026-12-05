import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { business } from '../lib/business';
import { useCart, priceOf } from '../lib/cart';
import { brl } from '../lib/catalog';
import { track } from '../lib/metrics';
import { supabase } from '../lib/supabase';
import { whatsappLink } from '../lib/whatsapp';

const input =
  'w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none';

/** Monta o resumo do pedido para mandar pelo WhatsApp. */
function resumo(
  nome: string,
  linhas: Array<{ nome: string; q: number; preco: number | null }>,
  total: number,
  entrega: string,
) {
  const itens = linhas
    .map((l) => `• ${l.q}x ${l.nome}${l.preco !== null ? ` (${brl(l.preco)})` : ''}`)
    .join('\n');
  return `Olá! Sou ${nome} e fiz um pedido pelo site:\n${itens}\nTotal: ${brl(total)}\n${entrega === 'entrega' ? 'Para entregar' : 'Vou retirar'}`;
}

/**
 * Meu pedido: o visitante revisa os itens e envia. O pedido vai para o banco do
 * negócio (o visitante só envia; quem vê é a equipe). O código do pedido é
 * criado aqui, para gravar os itens sem precisar ler o banco.
 */
export default function FazerPedido() {
  const cart = useCart();
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [entrega, setEntrega] = useState<'retirada' | 'entrega'>('retirada');
  const [endereco, setEndereco] = useState('');
  const [observacao, setObservacao] = useState('');
  const [state, setState] = useState<'enviando' | 'erro' | null>(null);
  const [enviado, setEnviado] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || cart.lines.length === 0 || !nome.trim()) return;
    setState('enviando');
    const id = crypto.randomUUID();
    const linhas = cart.lines.map((l) => ({
      nome: l.item.nome,
      q: l.quantidade,
      preco: priceOf(l.item),
    }));
    const p = await supabase.from('pedidos').insert({
      id,
      cliente_nome: nome.trim(),
      cliente_telefone: telefone.trim() || null,
      entrega,
      endereco: entrega === 'entrega' ? endereco.trim() || null : null,
      observacao: observacao.trim() || null,
      total: cart.total,
    });
    if (p.error) return setState('erro');
    const i = await supabase.from('pedido_itens').insert(
      cart.lines.map((l) => ({
        pedido_id: id,
        item_id: l.item.id,
        nome: l.item.nome,
        quantidade: l.quantidade,
        preco: priceOf(l.item),
      })),
    );
    if (i.error) return setState('erro');
    track('form_submit', 'pedido');
    setEnviado(resumo(nome.trim(), linhas, cart.total, entrega));
    cart.clear();
    setState(null);
  };

  if (enviado) {
    const wa = whatsappLink(business.contact.whatsapp, enviado);
    return (
      <section
        className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-12"
        data-ab-id="pedido-enviado"
      >
        <h1 className="font-display text-3xl font-bold text-ink">Pedido enviado</h1>
        <p className="text-ink/70">Recebemos seu pedido. Vamos confirmar com você em breve.</p>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="w-fit rounded-lg bg-[#1f9d55] px-4 py-2 font-semibold text-white"
          >
            Enviar também pelo WhatsApp
          </a>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12" data-ab-id="pedido">
      <h1 className="font-display text-3xl font-bold text-ink" data-ab-id="pedido-titulo">
        Meu pedido
      </h1>
      {cart.lines.length === 0 ? (
        <p className="text-ink/70" data-ab-id="pedido-vazio">
          Seu pedido está vazio.{' '}
          <Link to="/catalogo" className="text-brand underline">
            Ver {business.catalog.title.toLowerCase()}
          </Link>
        </p>
      ) : (
        <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
          <ul className="flex flex-col divide-y divide-black/5 rounded-xl bg-white shadow-sm">
            {cart.lines.map((l) => (
              <li key={l.item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <span className="font-medium text-ink">{l.item.nome}</span>
                <span className="flex items-center gap-3">
                  <label className="text-sm text-ink/70">
                    Quantidade{' '}
                    <input
                      type="number"
                      min={0}
                      max={999}
                      className="w-16 rounded border border-black/15 px-2 py-1"
                      value={l.quantidade}
                      onChange={(e) => cart.setQty(l.item.id, Number(e.target.value))}
                      aria-label={`Quantidade de ${l.item.nome}`}
                    />
                  </label>
                  {priceOf(l.item) !== null && (
                    <span className="text-ink">
                      {brl((priceOf(l.item) as number) * l.quantidade)}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-right font-semibold text-ink" data-ab-id="pedido-total">
            Total: {brl(cart.total)}
          </p>
          <label className="flex flex-col gap-1 text-sm font-medium text-ink">
            Seu nome
            <input
              className={input}
              required
              maxLength={120}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-ink">
            Telefone ou WhatsApp
            <input
              className={input}
              type="tel"
              maxLength={30}
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-ink">
            Como prefere receber
            <select
              className={input}
              value={entrega}
              onChange={(e) => setEntrega(e.target.value as 'retirada' | 'entrega')}
            >
              <option value="retirada">Vou retirar</option>
              <option value="entrega">Entregar no endereço</option>
            </select>
          </label>
          {entrega === 'entrega' && (
            <label className="flex flex-col gap-1 text-sm font-medium text-ink">
              Endereço
              <input
                className={input}
                required
                maxLength={300}
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
              />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm font-medium text-ink">
            Observação
            <textarea
              className={input}
              rows={2}
              maxLength={1000}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </label>
          {state === 'erro' && (
            <p className="text-sm text-red-700" role="alert">
              Não foi possível enviar o pedido agora. Tente de novo ou fale pelo WhatsApp.
            </p>
          )}
          <button
            type="submit"
            disabled={state === 'enviando'}
            className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-60"
          >
            {state === 'enviando' ? 'Enviando…' : 'Enviar pedido'}
          </button>
        </form>
      )}
    </section>
  );
}
