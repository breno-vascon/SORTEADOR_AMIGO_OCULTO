-- Rode no Supabase: SQL Editor > New query > Run

create table if not exists public.draws (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  share_code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  name text not null,
  pin_hash text,
  target_id uuid references public.participants(id) on delete set null,
  drawn_at timestamptz,
  created_at timestamptz not null default now(),
  unique (draw_id, name)
);

create index if not exists participants_draw_idx on public.participants(draw_id);
create index if not exists draws_owner_idx on public.draws(owner_id);

-- RLS ligado e SEM policies: a chave publica (anon) nao le nem escreve nada.
-- Todo acesso passa pelas rotas da API (servidor), que usam a service role key
-- e checam dono/admin/PIN.
alter table public.draws enable row level security;
alter table public.participants enable row level security;
