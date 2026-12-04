-- Porplate 2.0: portfolios de cada usuario.
-- Correr en el SQL Editor de Neon. Se puede repetir sin problema (no borra nada).
--
-- owner_id es el id del usuario que devuelve Neon Auth (campo "sub" del token).
-- La API es la única que toca estas tablas y siempre filtra por owner_id.

create extension if not exists pgcrypto;

-- Un usuario puede tener varios portfolios. El slug es el nombre público (porplate.com/slug).
create table if not exists public.portfolios (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique
              check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  owner_id    uuid not null,
  publicado   boolean not null default false,
  plantilla   text not null default 'base',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists portfolios_owner_idx on public.portfolios (owner_id, created_at desc);

-- Perfil: una fila por portfolio.
create table if not exists public.portfolio_perfil (
  portfolio_id uuid primary key references public.portfolios (id) on delete cascade,
  nombre       text    not null default '',
  rol_es       text    not null default '',
  rol_en       text    not null default '',
  bio_es       text    not null default '',
  bio_en       text    not null default '',
  ubicacion    text    not null default '',
  foto         text    not null default '',
  disponible   boolean not null default true,
  email        text    not null default '',
  github       text    not null default '',
  linkedin     text    not null default '',
  twitter      text    not null default '',
  sitio        text    not null default ''
);

-- Proyectos de cada portfolio.
create table if not exists public.portfolio_proyectos (
  id             uuid primary key default gen_random_uuid(),
  portfolio_id   uuid not null references public.portfolios (id) on delete cascade,
  title_es       text   not null,
  title_en       text   not null default '',
  description_es text   not null default '',
  description_en text   not null default '',
  image          text   not null default '',
  repo           text   not null default '',
  demo           text   not null default '',
  tecnologias    text[] not null default '{}',
  destacado      boolean not null default false,
  orden          integer not null default 0,
  created_at     timestamptz not null default now()
);
create index if not exists portfolio_proyectos_portfolio_idx
  on public.portfolio_proyectos (portfolio_id, orden, created_at);

-- Mantiene updated_at al día.
create or replace function public.tocar_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists portfolios_updated_at on public.portfolios;
create trigger portfolios_updated_at before update on public.portfolios
  for each row execute function public.tocar_updated_at();

-- Nadie entra por la API pública de la base: solo la API de Porplate, con su propia conexión.
alter table public.portfolios          enable row level security;
alter table public.portfolio_perfil    enable row level security;
alter table public.portfolio_proyectos enable row level security;
