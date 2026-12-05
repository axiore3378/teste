import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase';

type TeamState = 'verificando' | 'ok' | 'fora' | 'sem-banco' | 'erro';

/**
 * Área do negócio só para a equipe. A primeira conta que entra vira a dona
 * (função ab_assumir_negocio no banco); outras contas não mexem em nada: a
 * regra está no banco (RLS), esta tela só explica.
 */
export function RequireTeam({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TeamState>(supabase ? 'verificando' : 'sem-banco');
  useEffect(() => {
    if (!supabase) return;
    void supabase.rpc('ab_assumir_negocio').then(({ data, error }) => {
      if (error) setState('erro');
      else setState(data === true ? 'ok' : 'fora');
    });
  }, []);
  if (state === 'ok') return <>{children}</>;
  const text: Record<Exclude<TeamState, 'ok'>, string> = {
    verificando: 'Verificando o acesso…',
    fora: 'Esta conta não faz parte da equipe deste negócio. Peça para a pessoa responsável incluir você.',
    'sem-banco': 'A área do negócio funciona quando o banco do site estiver ligado.',
    erro: 'Não foi possível verificar o acesso. Confira se a migração do banco foi aplicada.',
  };
  return (
    <p
      className="mx-auto max-w-xl px-4 py-16 text-center text-ink/70"
      role="status"
      data-ab-id="equipe-aviso"
    >
      {text[state]}
    </p>
  );
}
