const minutes = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return (h ?? 0) * 60 + (m ?? 0);
};
/** Intervalos do dia (data local no formato AAAA-MM-DD), conforme o horário do negócio. */
export function slotsFor(day, agenda) {
    const [y, mo, d] = day.split('-').map(Number);
    if (!y || !mo || !d)
        return [];
    const base = new Date(y, mo - 1, d);
    if (!agenda.dias.includes(base.getDay()))
        return [];
    const out = [];
    for (let t = minutes(agenda.abre); t + agenda.duracaoMin <= minutes(agenda.fecha); t += agenda.duracaoMin) {
        const inicio = new Date(y, mo - 1, d, Math.floor(t / 60), t % 60);
        out.push({ inicio, fim: new Date(inicio.getTime() + agenda.duracaoMin * 60_000) });
    }
    return out;
}
export const overlaps = (a, b) => new Date(a.inicio).getTime() < new Date(b.fim).getTime() &&
    new Date(b.inicio).getTime() < new Date(a.fim).getTime();
export const hhmm = (d) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
//# sourceMappingURL=agenda.js.map