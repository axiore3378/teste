import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Inbox, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { badgeTone, formatValue, phoneDigits, } from '../lib/resources';
import { supabase } from '../lib/supabase';
const input = 'w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-ink shadow-sm transition-colors placeholder:text-ink/40 focus:border-brand focus:ring-4 focus:ring-brand/15 focus:outline-none';
const NUMERIC = ['integer', 'money'];
/** Converte o valor do formulário para o tipo do banco. */
function toDb(field, raw) {
    if (field.type === 'boolean')
        return Boolean(raw);
    if (raw === '')
        return null;
    if (field.type === 'phone')
        return phoneDigits(String(raw)) || null;
    if (field.type === 'integer')
        return Number.parseInt(String(raw), 10);
    if (field.type === 'money')
        return Number(String(raw).replace(',', '.'));
    if (field.type === 'datetime')
        return new Date(String(raw)).toISOString();
    return raw;
}
function FieldInput({ field, value, refs, onChange, }) {
    const id = `campo-${field.name}`;
    if (field.type === 'boolean') {
        return (_jsxs("label", { className: "flex min-h-11 items-center gap-3 rounded-xl border border-black/10 bg-white px-3.5 text-sm font-medium text-ink", htmlFor: id, children: [_jsx("input", { id: id, className: "size-4 accent-brand", type: "checkbox", checked: Boolean(value), onChange: (e) => onChange(e.target.checked) }), field.label] }));
    }
    const common = { id, required: field.required, className: input };
    let control;
    if (field.type === 'select' || field.type === 'ref') {
        const options = field.type === 'select'
            ? (field.options ?? [])
            : (refs[field.ref?.table ?? ''] ?? []).map((r) => ({
                value: r.id,
                label: String(r[field.ref?.labelField ?? 'id']),
            }));
        control = (_jsxs("select", { ...common, value: String(value), onChange: (e) => onChange(e.target.value), children: [_jsx("option", { value: "", children: "Escolha\u2026" }), options.map((o) => (_jsx("option", { value: o.value, children: o.label }, o.value)))] }));
    }
    else if (field.type === 'longtext') {
        control = (_jsx("textarea", { ...common, rows: 3, value: String(value), onChange: (e) => onChange(e.target.value) }));
    }
    else {
        const type = field.type === 'integer' || field.type === 'money'
            ? 'number'
            : field.type === 'date'
                ? 'date'
                : field.type === 'datetime'
                    ? 'datetime-local'
                    : field.type === 'phone'
                        ? 'tel'
                        : 'text';
        control = (_jsx("input", { ...common, type: type, step: field.type === 'money' ? '0.01' : undefined, value: String(value), onChange: (e) => onChange(e.target.value) }));
    }
    return (_jsxs("div", { className: `flex flex-col gap-1.5 ${field.type === 'longtext' ? 'sm:col-span-2' : ''}`, children: [_jsxs("label", { htmlFor: id, className: "text-sm font-medium text-ink", children: [field.label, field.required ? ' *' : ''] }), control] }));
}
/** Lista e formulário de um cadastro, lendo e gravando no Supabase do cliente (com RLS). */
export function ResourcePage({ resource }) {
    const [rows, setRows] = useState([]);
    const [refs, setRefs] = useState({});
    const [form, setForm] = useState({});
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const load = useCallback(async () => {
        if (!supabase)
            return setLoaded(true);
        const { data, error: e } = await supabase
            .from(resource.table)
            .select('*')
            .order(resource.order.field, { ascending: resource.order.ascending });
        if (e)
            setError(e.message);
        else
            setRows((data ?? []));
        const next = {};
        for (const f of resource.fields.filter((x) => x.type === 'ref' && x.ref)) {
            const { data: r } = await supabase.from(f.ref?.table).select('*');
            next[f.ref?.table] = (r ?? []);
        }
        setRefs(next);
        setLoaded(true);
    }, [resource]);
    useEffect(() => {
        void load();
    }, [load]);
    const reset = () => {
        setForm({});
        setEditing(null);
    };
    const submit = async (e) => {
        e.preventDefault();
        if (!supabase)
            return;
        setBusy(true);
        setError(null);
        const values = Object.fromEntries(resource.fields.map((f) => [
            f.name,
            toDb(f, form[f.name] ?? (f.type === 'boolean' ? false : '')),
        ]));
        const { error: e2 } = editing
            ? await supabase.from(resource.table).update(values).eq('id', editing)
            : await supabase.from(resource.table).insert(values);
        setBusy(false);
        if (e2)
            return setError(e2.message);
        reset();
        await load();
    };
    const edit = (row) => {
        setEditing(row.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setForm(Object.fromEntries(resource.fields.map((f) => {
            const v = row[f.name];
            if (f.type === 'boolean')
                return [f.name, Boolean(v)];
            if (f.type === 'datetime' && v)
                return [f.name, String(v).slice(0, 16)];
            return [f.name, v === null || v === undefined ? '' : String(v)];
        })));
    };
    const remove = async (row) => {
        if (!supabase || !window.confirm(`Apagar este ${resource.singular.toLowerCase()}?`))
            return;
        const { error: e } = await supabase.from(resource.table).delete().eq('id', row.id);
        if (e)
            setError(e.message);
        await load();
    };
    const listed = resource.listFields
        .map((n) => resource.fields.find((f) => f.name === n))
        .filter((f) => Boolean(f));
    const cell = (f, row) => {
        const text = formatValue(f, row[f.name], refs);
        if (f.type === 'select' && text !== '—') {
            return (_jsx("span", { className: `inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeTone(String(row[f.name]))}`, children: text }));
        }
        return text;
    };
    const count = rows.length === 1 ? '1 registro' : `${rows.length} registros`;
    return (_jsxs("main", { className: "mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10", "data-ab-id": `${resource.table}-pagina`, children: [_jsxs("div", { className: "flex flex-col gap-1", children: [_jsx("h1", { className: "font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl", "data-ab-id": `${resource.table}-titulo`, children: resource.title }), _jsxs("p", { className: "text-sm text-muted", children: [loaded ? count : 'Carregando…', " \u00B7 cadastre, edite e acompanhe por aqui."] })] }), error && (_jsx("p", { role: "alert", className: "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700", children: error })), _jsxs("form", { onSubmit: submit, "aria-label": editing ? `Editar ${resource.singular}` : `Novo ${resource.singular}`, className: "flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-soft sm:p-6", children: [_jsxs("p", { className: "flex items-center gap-2 font-display text-base font-semibold text-ink", children: [_jsx("span", { className: "inline-flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand", children: editing ? (_jsx(Pencil, { "aria-hidden": "true", className: "size-4" })) : (_jsx(Plus, { "aria-hidden": "true", className: "size-4" })) }), editing ? 'Editar cadastro' : 'Novo cadastro'] }), _jsx("div", { className: "grid gap-4 sm:grid-cols-2", children: resource.fields.map((f) => (_jsx(FieldInput, { field: f, refs: refs, value: form[f.name] ?? (f.type === 'boolean' ? false : ''), onChange: (v) => setForm((s) => ({ ...s, [f.name]: v })) }, f.name))) }), _jsxs("div", { className: "flex flex-wrap gap-2 border-t border-line pt-4", children: [_jsx("button", { type: "submit", disabled: busy, className: "inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 font-semibold text-brand-contrast shadow-brand transition hover:brightness-110 disabled:opacity-60", children: editing ? 'Salvar alterações' : `Adicionar ${resource.singular.toLowerCase()}` }), editing && (_jsx("button", { type: "button", onClick: reset, className: "inline-flex min-h-11 items-center rounded-xl px-4 font-medium text-ink/70 hover:bg-black/5", children: "Cancelar" }))] })] }), !loaded ? (_jsx("div", { className: "flex flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-soft", children: [0, 1, 2].map((n) => (_jsx("div", { className: "h-10 animate-pulse rounded-lg bg-black/5" }, n))) })) : rows.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center gap-3 rounded-card border border-dashed border-black/15 bg-white px-6 py-14 text-center", "data-ab-id": `${resource.table}-vazio`, children: [_jsx("span", { className: "inline-flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand", children: _jsx(Inbox, { "aria-hidden": "true", className: "size-7" }) }), _jsx("p", { className: "font-display text-lg font-semibold text-ink", children: "Nada cadastrado ainda." }), _jsxs("p", { className: "max-w-sm text-sm text-muted", children: ["Preencha o formul\u00E1rio acima para adicionar o primeiro ", resource.singular.toLowerCase(), ". Ele aparece aqui na hora."] })] })) : (_jsx("div", { className: "overflow-hidden md:rounded-card md:border md:border-line md:bg-white md:shadow-soft", children: _jsxs("table", { className: "block w-full text-left text-sm md:table", children: [_jsx("thead", { className: "hidden bg-surface/60 md:table-header-group", children: _jsxs("tr", { children: [listed.map((f) => (_jsx("th", { className: `px-4 py-3 text-xs font-semibold tracking-wide text-muted uppercase ${NUMERIC.includes(f.type) ? 'text-right' : ''}`, children: f.label }, f.name))), _jsx("th", { className: "px-4 py-3", children: _jsx("span", { className: "sr-only", children: "A\u00E7\u00F5es" }) })] }) }), _jsx("tbody", { className: "flex flex-col gap-3 md:table-row-group md:divide-y md:divide-line", children: rows.map((row) => (_jsxs("tr", { className: "flex flex-col gap-2 rounded-card border border-line bg-white p-4 shadow-soft transition-colors md:table-row md:rounded-none md:border-0 md:p-0 md:shadow-none md:hover:bg-surface/60", children: [listed.map((f) => (_jsxs("td", { className: `flex items-center justify-between gap-4 md:table-cell md:px-4 md:py-3 ${NUMERIC.includes(f.type) ? 'tabular-nums md:text-right' : ''}`, children: [_jsx("span", { className: "text-xs font-medium text-muted md:hidden", children: f.label }), cell(f, row)] }, f.name))), _jsxs("td", { className: "flex justify-end gap-1 border-t border-line pt-2 md:table-cell md:border-0 md:px-4 md:py-3 md:text-right md:whitespace-nowrap", children: [_jsxs("button", { type: "button", onClick: () => edit(row), className: "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 font-medium text-brand hover:bg-brand/10", children: [_jsx(Pencil, { "aria-hidden": "true", className: "size-4" }), "Editar"] }), _jsxs("button", { type: "button", onClick: () => void remove(row), className: "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 font-medium text-red-700 hover:bg-red-50", children: [_jsx(Trash2, { "aria-hidden": "true", className: "size-4" }), "Apagar"] })] })] }, row.id))) })] }) }))] }));
}
//# sourceMappingURL=ResourcePage.js.map