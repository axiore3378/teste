import { phoneDigits } from './resources';
import { supabase } from './supabase';
/**
 * Acha o cliente pelo telefone (só dígitos) ou cadastra um novo. Assim pedidos
 * e agendamentos da mesma pessoa apontam para o mesmo cadastro.
 */
export async function ensureCliente(nome, telefone) {
    if (!supabase)
        throw new Error('Banco não ligado');
    const digits = telefone ? phoneDigits(telefone) : '';
    if (digits) {
        const found = await supabase.from('clientes').select('id').eq('telefone', digits);
        if (found.error)
            throw new Error(found.error.message);
        const first = (found.data ?? [])[0];
        if (first)
            return first.id;
    }
    const id = crypto.randomUUID();
    const created = await supabase.from('clientes').insert({ id, nome, telefone: digits || null });
    if (created.error)
        throw new Error(created.error.message);
    return id;
}
//# sourceMappingURL=clientes.js.map