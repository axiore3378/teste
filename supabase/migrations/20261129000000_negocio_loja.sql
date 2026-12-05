-- Banco inicial do negócio Loja e comércio (gerado do supabase/schema.json). Passos:
--   Criar a equipe do negócio (a primeira conta que entrar vira a dona)
--   Criar a tabela categorias (2 campo(s), acesso: team_public)
--   Criar a tabela itens (9 campo(s), acesso: team_public)
--   Criar a tabela contatos (7 campo(s), acesso: public_submit)
--   Criar a tabela movimentos (5 campo(s), acesso: team_only)
--   Criar a tabela estoque_minimo (2 campo(s), acesso: team_only)
--   Criar a tabela clientes (4 campo(s), acesso: team_only)
--   Criar a tabela profissionais (2 campo(s), acesso: team_public)
--   Criar a tabela agendamentos (10 campo(s), acesso: public_submit)
--   Criar a tabela ocupados (4 campo(s), acesso: team_public)
create table if not exists public.ab_equipe (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.ab_equipe enable row level security;
revoke all on public.ab_equipe from anon, authenticated;
grant select on public.ab_equipe to authenticated;
drop policy if exists "ab_equipe_select" on public.ab_equipe;
create policy "ab_equipe_select" on public.ab_equipe for select to authenticated using (user_id = (select auth.uid()));
create or replace function public.ab_na_equipe() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.ab_equipe where user_id = (select auth.uid())); $$;
create or replace function public.ab_assumir_negocio() returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then return false; end if;
  perform pg_advisory_xact_lock(hashtext('ab_equipe'));
  if not exists (select 1 from public.ab_equipe) then
    insert into public.ab_equipe (user_id) values (auth.uid());
  end if;
  return exists (select 1 from public.ab_equipe where user_id = auth.uid());
end;
$$;
revoke all on function public.ab_na_equipe() from public, anon;
revoke all on function public.ab_assumir_negocio() from public, anon;
grant execute on function public.ab_na_equipe() to authenticated;
grant execute on function public.ab_assumir_negocio() to authenticated;
create table public."categorias" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "nome" text not null,
  "ordem" integer not null default 0
);
create table public."itens" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "nome" text not null,
  "tipo" text not null default 'produto'::text,
  "descricao" text,
  "preco" numeric,
  "preco_promocional" numeric,
  "foto_url" text,
  "categoria_id" uuid,
  "destaque" boolean not null default false,
  "ativo" boolean not null default true
);
create table public."contatos" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "nome" text not null,
  "telefone" text,
  "email" text,
  "mensagem" text not null,
  "assunto" text not null default 'contato'::text,
  "item" text,
  "atendido" boolean not null default false
);
create table public."movimentos" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "item_id" uuid not null,
  "tipo" text not null,
  "quantidade" integer not null,
  "motivo" text,
  "pedido_id" uuid
);
create table public."estoque_minimo" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "item_id" uuid not null,
  "minimo" integer not null default 0
);
alter table public."estoque_minimo" add constraint "estoque_minimo_item_id_key" unique ("item_id");
create table public."clientes" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "nome" text not null,
  "telefone" text,
  "email" text,
  "observacoes" text
);
alter table public."clientes" add constraint "clientes_telefone_key" unique ("telefone");
create table public."profissionais" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "nome" text not null,
  "ativo" boolean not null default true
);
create table public."agendamentos" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "servico" text not null,
  "item_id" uuid,
  "profissional_id" uuid,
  "inicio" timestamptz not null,
  "fim" timestamptz not null,
  "cliente_nome" text not null,
  "cliente_telefone" text,
  "cliente_id" uuid,
  "status" text not null default 'solicitado'::text,
  "observacao" text
);
create table public."ocupados" (
  "id" uuid primary key default gen_random_uuid(),
  "created_at" timestamptz not null default now(),
  "user_id" uuid default auth.uid() references auth.users (id) on delete set null,
  "profissional_id" uuid not null,
  "inicio" timestamptz not null,
  "fim" timestamptz not null,
  "agendamento_id" uuid
);
alter table public."itens" add constraint "itens_categoria_id_fkey" foreign key ("categoria_id") references public."categorias" (id) on delete set null;
alter table public."movimentos" add constraint "movimentos_item_id_fkey" foreign key ("item_id") references public."itens" (id) on delete cascade;
alter table public."estoque_minimo" add constraint "estoque_minimo_item_id_fkey" foreign key ("item_id") references public."itens" (id) on delete cascade;
alter table public."agendamentos" add constraint "agendamentos_item_id_fkey" foreign key ("item_id") references public."itens" (id) on delete set null;
alter table public."agendamentos" add constraint "agendamentos_profissional_id_fkey" foreign key ("profissional_id") references public."profissionais" (id) on delete set null;
alter table public."agendamentos" add constraint "agendamentos_cliente_id_fkey" foreign key ("cliente_id") references public."clientes" (id) on delete set null;
alter table public."ocupados" add constraint "ocupados_profissional_id_fkey" foreign key ("profissional_id") references public."profissionais" (id) on delete cascade;
alter table public."ocupados" add constraint "ocupados_agendamento_id_fkey" foreign key ("agendamento_id") references public."agendamentos" (id) on delete cascade;
create index "categorias_user_id_idx" on public."categorias" ("user_id");
create index "categorias_ordem_idx" on public."categorias" ("ordem");
alter table public."categorias" enable row level security;
revoke all on public."categorias" from anon, authenticated;
grant select, insert, update, delete on public."categorias" to authenticated;
grant select on public."categorias" to anon;
create policy "categorias_select" on public."categorias" for select to anon, authenticated using (true);
create policy "categorias_insert" on public."categorias" for insert to authenticated with check ((select public.ab_na_equipe()));
create policy "categorias_update" on public."categorias" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "categorias_delete" on public."categorias" for delete to authenticated using ((select public.ab_na_equipe()));
create index "itens_categoria_id_fk_idx" on public."itens" ("categoria_id");
create index "itens_user_id_idx" on public."itens" ("user_id");
create index "itens_nome_idx" on public."itens" ("nome");
alter table public."itens" enable row level security;
revoke all on public."itens" from anon, authenticated;
grant select, insert, update, delete on public."itens" to authenticated;
grant select on public."itens" to anon;
create policy "itens_select" on public."itens" for select to anon, authenticated using (true);
create policy "itens_insert" on public."itens" for insert to authenticated with check ((select public.ab_na_equipe()));
create policy "itens_update" on public."itens" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "itens_delete" on public."itens" for delete to authenticated using ((select public.ab_na_equipe()));
create index "contatos_user_id_idx" on public."contatos" ("user_id");
create index "contatos_created_at_idx" on public."contatos" ("created_at");
alter table public."contatos" enable row level security;
revoke all on public."contatos" from anon, authenticated;
grant select, insert, update, delete on public."contatos" to authenticated;
create policy "contatos_select" on public."contatos" for select to authenticated using ((select public.ab_na_equipe()));
grant insert on public."contatos" to anon;
create policy "contatos_insert" on public."contatos" for insert to anon, authenticated with check (true);
create policy "contatos_update" on public."contatos" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "contatos_delete" on public."contatos" for delete to authenticated using ((select public.ab_na_equipe()));
create index "movimentos_item_id_fk_idx" on public."movimentos" ("item_id");
create index "movimentos_user_id_idx" on public."movimentos" ("user_id");
create index "movimentos_item_id_idx" on public."movimentos" ("item_id");
create index "movimentos_pedido_id_idx" on public."movimentos" ("pedido_id");
alter table public."movimentos" enable row level security;
revoke all on public."movimentos" from anon, authenticated;
grant select, insert, update, delete on public."movimentos" to authenticated;
create policy "movimentos_select" on public."movimentos" for select to authenticated using ((select public.ab_na_equipe()));
create policy "movimentos_insert" on public."movimentos" for insert to authenticated with check ((select public.ab_na_equipe()));
create policy "movimentos_update" on public."movimentos" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "movimentos_delete" on public."movimentos" for delete to authenticated using ((select public.ab_na_equipe()));
create index "estoque_minimo_item_id_fk_idx" on public."estoque_minimo" ("item_id");
create index "estoque_minimo_user_id_idx" on public."estoque_minimo" ("user_id");
alter table public."estoque_minimo" enable row level security;
revoke all on public."estoque_minimo" from anon, authenticated;
grant select, insert, update, delete on public."estoque_minimo" to authenticated;
create policy "estoque_minimo_select" on public."estoque_minimo" for select to authenticated using ((select public.ab_na_equipe()));
create policy "estoque_minimo_insert" on public."estoque_minimo" for insert to authenticated with check ((select public.ab_na_equipe()));
create policy "estoque_minimo_update" on public."estoque_minimo" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "estoque_minimo_delete" on public."estoque_minimo" for delete to authenticated using ((select public.ab_na_equipe()));
create index "clientes_user_id_idx" on public."clientes" ("user_id");
create index "clientes_nome_idx" on public."clientes" ("nome");
alter table public."clientes" enable row level security;
revoke all on public."clientes" from anon, authenticated;
grant select, insert, update, delete on public."clientes" to authenticated;
create policy "clientes_select" on public."clientes" for select to authenticated using ((select public.ab_na_equipe()));
create policy "clientes_insert" on public."clientes" for insert to authenticated with check ((select public.ab_na_equipe()));
create policy "clientes_update" on public."clientes" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "clientes_delete" on public."clientes" for delete to authenticated using ((select public.ab_na_equipe()));
create index "profissionais_user_id_idx" on public."profissionais" ("user_id");
alter table public."profissionais" enable row level security;
revoke all on public."profissionais" from anon, authenticated;
grant select, insert, update, delete on public."profissionais" to authenticated;
grant select on public."profissionais" to anon;
create policy "profissionais_select" on public."profissionais" for select to anon, authenticated using (true);
create policy "profissionais_insert" on public."profissionais" for insert to authenticated with check ((select public.ab_na_equipe()));
create policy "profissionais_update" on public."profissionais" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "profissionais_delete" on public."profissionais" for delete to authenticated using ((select public.ab_na_equipe()));
create index "agendamentos_item_id_fk_idx" on public."agendamentos" ("item_id");
create index "agendamentos_profissional_id_fk_idx" on public."agendamentos" ("profissional_id");
create index "agendamentos_cliente_id_fk_idx" on public."agendamentos" ("cliente_id");
create index "agendamentos_user_id_idx" on public."agendamentos" ("user_id");
create index "agendamentos_inicio_idx" on public."agendamentos" ("inicio");
alter table public."agendamentos" enable row level security;
revoke all on public."agendamentos" from anon, authenticated;
grant select, insert, update, delete on public."agendamentos" to authenticated;
create policy "agendamentos_select" on public."agendamentos" for select to authenticated using ((select public.ab_na_equipe()));
grant insert on public."agendamentos" to anon;
create policy "agendamentos_insert" on public."agendamentos" for insert to anon, authenticated with check (true);
create policy "agendamentos_update" on public."agendamentos" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "agendamentos_delete" on public."agendamentos" for delete to authenticated using ((select public.ab_na_equipe()));
create index "ocupados_profissional_id_fk_idx" on public."ocupados" ("profissional_id");
create index "ocupados_agendamento_id_fk_idx" on public."ocupados" ("agendamento_id");
create index "ocupados_user_id_idx" on public."ocupados" ("user_id");
create index "ocupados_inicio_idx" on public."ocupados" ("inicio");
alter table public."ocupados" enable row level security;
revoke all on public."ocupados" from anon, authenticated;
grant select, insert, update, delete on public."ocupados" to authenticated;
grant select on public."ocupados" to anon;
create policy "ocupados_select" on public."ocupados" for select to anon, authenticated using (true);
create policy "ocupados_insert" on public."ocupados" for insert to authenticated with check ((select public.ab_na_equipe()));
create policy "ocupados_update" on public."ocupados" for update to authenticated using ((select public.ab_na_equipe())) with check ((select public.ab_na_equipe()));
create policy "ocupados_delete" on public."ocupados" for delete to authenticated using ((select public.ab_na_equipe()));
