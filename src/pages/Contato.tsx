import { ContactForm } from '../components/ContactForm';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { business } from '../lib/business';

/** Contato: só mostra o que o negócio informou (nada inventado). */
export default function Contato() {
  const c = business.contact;
  const linhas = [
    { rotulo: 'Telefone', valor: c.phone, id: 'contato-telefone' },
    { rotulo: 'E-mail', valor: c.email, id: 'contato-email' },
    { rotulo: 'Endereço', valor: c.address, id: 'contato-endereco' },
    { rotulo: 'Horário', valor: c.hours, id: 'contato-horario' },
  ].filter((l) => l.valor.trim());
  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12" data-ab-id="contato">
      <h1 className="font-display text-3xl font-bold text-ink" data-ab-id="contato-titulo">
        Fale com a gente
      </h1>
      <WhatsAppButton id="contato-whatsapp" />
      {linhas.length > 0 ? (
        <dl className="grid gap-3 rounded-xl bg-white p-5 shadow-sm" data-ab-id="contato-dados">
          {linhas.map((l) => (
            <div key={l.id} data-ab-id={l.id}>
              <dt className="text-sm text-ink/60">{l.rotulo}</dt>
              <dd className="text-ink">{l.valor}</dd>
            </div>
          ))}
        </dl>
      ) : (
        !c.whatsapp && (
          <p className="text-sm text-ink/60" data-ab-id="contato-vazio">
            Os dados de contato aparecem aqui quando forem preenchidos na configuração do negócio.
          </p>
        )
      )}
      <ContactForm assunto="contato" id="contato-form" />
    </section>
  );
}
