import { useState, type FormEvent } from 'react';
import { track } from '../lib/metrics';
import { supabase } from '../lib/supabase';

const input =
  'w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none';

/**
 * Formulário que grava a mensagem no banco do negócio (tabela contatos). O
 * visitante só consegue enviar; quem lê é a equipe, em "Mensagens recebidas".
 */
export function ContactForm({
  assunto,
  item,
  id,
  submitLabel = 'Enviar mensagem',
}: {
  assunto: 'contato' | 'orcamento';
  item?: string;
  id: string;
  submitLabel?: string;
}) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [state, setState] = useState<'ok' | 'enviando' | 'erro' | null>(null);
  if (!supabase) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !nome.trim() || !mensagem.trim()) return;
    setState('enviando');
    const { error } = await supabase.from('contatos').insert({
      nome: nome.trim(),
      telefone: telefone.trim() || null,
      email: email.trim() || null,
      mensagem: mensagem.trim(),
      assunto,
      item: item?.trim() || null,
    });
    if (error) return setState('erro');
    track('form_submit', assunto);
    setState('ok');
    setNome('');
    setTelefone('');
    setEmail('');
    setMensagem('');
  };

  if (state === 'ok')
    return (
      <p className="rounded-xl bg-white p-5 text-ink" role="status" data-ab-id={`${id}-enviado`}>
        Recebemos sua mensagem. Vamos responder em breve.
      </p>
    );
  return (
    <form
      onSubmit={(e) => void submit(e)}
      className="flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm"
      data-ab-id={id}
    >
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
          maxLength={30}
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        E-mail
        <input
          className={input}
          type="email"
          maxLength={160}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Mensagem
        <textarea
          className={input}
          required
          rows={4}
          maxLength={2000}
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
        />
      </label>
      {state === 'erro' && (
        <p className="text-sm text-red-700" role="alert">
          Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.
        </p>
      )}
      <button
        type="submit"
        disabled={state === 'enviando'}
        className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-contrast disabled:opacity-60"
      >
        {state === 'enviando' ? 'Enviando…' : submitLabel}
      </button>
    </form>
  );
}
