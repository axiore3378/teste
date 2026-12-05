/** Telefone guardado só com dígitos (sem o 55 do Brasil), para não cadastrar a mesma pessoa duas vezes. */
export function phoneDigits(raw) {
    const d = raw.replace(/\D/g, '');
    return (d.length === 12 || d.length === 13) && d.startsWith('55') ? d.slice(2) : d;
}
export function formatPhone(digits) {
    if (digits.length === 11)
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    if (digits.length === 10)
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return digits;
}
export function formatValue(field, value, refs) {
    if (value === null || value === undefined || value === '')
        return '—';
    switch (field.type) {
        case 'phone':
            return formatPhone(String(value));
        case 'money':
            return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        case 'boolean':
            return value ? 'Sim' : 'Não';
        case 'date':
            return new Date(`${String(value)}T00:00:00`).toLocaleDateString('pt-BR');
        case 'datetime':
            return new Date(String(value)).toLocaleString('pt-BR', {
                dateStyle: 'short',
                timeStyle: 'short',
            });
        case 'select':
            return field.options?.find((o) => o.value === value)?.label ?? String(value);
        case 'ref': {
            const row = refs[field.ref?.table ?? '']?.find((r) => r.id === value);
            return row ? String(row[field.ref?.labelField ?? 'id']) : '—';
        }
        default:
            return String(value);
    }
}
/** Cor do selo de situação pelo valor (verde concluído, âmbar pendente, vermelho cancelado). */
const TONES = [
    [/cancel|atras|recus|inativ|perdid/i, 'bg-red-50 text-red-700 ring-red-600/15'],
    [
        /conclu|confirm|pago|entreg|ativo|aprovad|feito|ganh/i,
        'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    ],
    [
        /marcad|pend|aguard|abert|novo|solicit|andamento/i,
        'bg-amber-50 text-amber-800 ring-amber-600/20',
    ],
];
export function badgeTone(value) {
    return TONES.find(([re]) => re.test(value))?.[1] ?? 'bg-brand/10 text-brand ring-brand/15';
}
//# sourceMappingURL=resources.js.map