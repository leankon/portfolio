-- Porplate 2.0: skills, idiomas, experiencia y certificados de cada portfolio.
-- Correr en el SQL Editor de Neon, después de 001. Se puede repetir sin problema.

create table if not exists public.portfolio_skills (
  id           uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios (id) on delete cascade,
  nombre       text not null,
  categoria    text not null default 'herramienta'
               check (categoria in ('lenguaje', 'framework', 'herramienta')),
  icono        text not null default '',
  orden        integer not null default 0,
  created_at   timestamptz not null default now()
);

create table if not exists public.portfolio_idiomas (
  id           uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios (id) on delete cascade,
  nombre_es    text not null,
  nombre_en    text not null default '',
  nivel_es     text not null default '',
  nivel_en     text not null default '',
  orden        integer not null default 0,
  created_at   timestamptz not null default now()
);

create table if not exists public.portfolio_experiencia (
  id             uuid primary key default gen_random_uuid(),
  portfolio_id   uuid not null references public.portfolios (id) on delete cascade,
  tipo           text not null default 'trabajo' check (tipo in ('trabajo', 'educacion')),
  organizacion   text not null,
  rol_es         text not null,
  rol_en         text not null default '',
  desde          text not null default '',
  hasta          text not null default '',
  descripcion_es text not null default '',
  descripcion_en text not null default '',
  orden          integer not null default 0,
  created_at     timestamptz not null default now()
);

create table if not exists public.portfolio_certificados (
  id           uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios (id) on delete cascade,
  title        text not null,
  issuer       text not null,
  fecha        text not null default '',
  link         text not null default '',
  image        text not null default '',
  orden        integer not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists portfolio_skills_idx       on public.portfolio_skills (portfolio_id, orden, created_at);
create index if not exists portfolio_idiomas_idx      on public.portfolio_idiomas (portfolio_id, orden, created_at);
create index if not exists portfolio_experiencia_idx  on public.portfolio_experiencia (portfolio_id, orden, created_at);
create index if not exists portfolio_certificados_idx on public.portfolio_certificados (portfolio_id, orden, created_at);

alter table public.portfolio_skills       enable row level security;
alter table public.portfolio_idiomas      enable row level security;
alter table public.portfolio_experiencia  enable row level security;
alter table public.portfolio_certificados enable row level security;
