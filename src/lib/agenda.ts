/** Horários de atendimento: os intervalos de um dia e a checagem de conflito. */
export interface Slot {
  inicio: Date;
  fim: Date;
}

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** Intervalos do dia (data local no formato AAAA-MM-DD), conforme o horário do negócio. */
export function slotsFor(
  day: string,
  agenda: { abre: string; fecha: string; duracaoMin: number; dias: number[] },
): Slot[] {
  const [y, mo, d] = day.split('-').map(Number);
  if (!y || !mo || !d) return [];
  const base = new Date(y, mo - 1, d);
  if (!agenda.dias.includes(base.getDay())) return [];
  const out: Slot[] = [];
  for (
    let t = minutes(agenda.abre);
    t + agenda.duracaoMin <= minutes(agenda.fecha);
    t += agenda.duracaoMin
  ) {
    const inicio = new Date(y, mo - 1, d, Math.floor(t / 60), t % 60);
    out.push({ inicio, fim: new Date(inicio.getTime() + agenda.duracaoMin * 60_000) });
  }
  return out;
}

export const overlaps = (
  a: { inicio: Date | string; fim: Date | string },
  b: { inicio: Date | string; fim: Date | string },
) =>
  new Date(a.inicio).getTime() < new Date(b.fim).getTime() &&
  new Date(b.inicio).getTime() < new Date(a.fim).getTime();

export const hhmm = (d: Date) =>
  d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
