-- Porplate: todas las tablas del portfolio.
-- Pegá este script en el SQL Editor de Neon o de Supabase y ejecutalo (botón Run).
-- Se puede volver a correr sin problema: no borra lo que ya cargaste.
--
-- Si ya habías corrido una versión vieja de este script (la que tenía "proyectos",
-- "diplomas" y "perfil" con otras columnas), borrá esas tablas antes con:
--   drop table if exists diplomas, proyectos, perfil cascade;

-- Ajustes del sitio (una sola fila, id = 1).
create table if not exists config (
  id                integer primary key default 1 check (id = 1),
  acento            text  not null default '#4f46e5',
  secciones         jsonb not null default '{"skills":true,"proyectos":true,"experiencia":true,"certificados":true,"contacto":true}',
  lenguajes_github  jsonb not null default '[]',
  lenguajes_github_actualizado timestamptz
);
insert into config (id) values (1) on conflict (id) do nothing;

-- Tu perfil (una sola fila, id = 1). Los textos tienen versión en español (_es) e inglés (_en).
create table if not exists perfil (
  id         integer primary key default 1 check (id = 1),
  nombre     text    not null default 'Tu nombre',
  rol_es     text    not null default '',
  rol_en     text    not null default '',
  bio_es     text    not null default '',
  bio_en     text    not null default '',
  ubicacion  text    not null default '',
  foto       text    not null default '',
  disponible boolean not null default true,
  email      text    not null default '',
  github     text    not null default '',
  linkedin   text    not null default '',
  twitter    text    not null default '',
  sitio      text    not null default ''
);
insert into perfil (id) values (1) on conflict (id) do nothing;

-- Idiomas que hablás (español, inglés, etc.).
create table if not exists idiomas (
  id        serial primary key,
  nombre_es text not null,
  nombre_en text not null default '',
  nivel_es  text not null default '',
  nivel_en  text not null default '',
  orden     integer not null default 0
);

-- Skills: lenguajes de programación, frameworks y herramientas.
create table if not exists skills (
  id        serial primary key,
  nombre    text not null,
  categoria text not null default 'herramienta'
            check (categoria in ('lenguaje', 'framework', 'herramienta')),
  icono     text not null default '',
  orden     integer not null default 0
);

-- Proyectos.
create table if not exists proyectos (
  id             serial primary key,
  title_es       text not null,
  title_en       text not null default '',
  description_es text not null default '',
  description_en text not null default '',
  image          text not null default '',
  repo           text not null default '',
  demo           text not null default '',
  tecnologias    text[] not null default '{}',
  destacado      boolean not null default false,
  orden          integer not null default 0,
  created_at     timestamptz not null default now()
);

-- Experiencia laboral y educación (línea de tiempo).
create table if not exists experiencia (
  id             serial primary key,
  tipo           text not null default 'trabajo' check (tipo in ('trabajo', 'educacion')),
  organizacion   text not null,
  rol_es         text not null,
  rol_en         text not null default '',
  desde          text not null default '',
  hasta          text not null default '',
  descripcion_es text not null default '',
  descripcion_en text not null default '',
  orden          integer not null default 0
);

-- Certificados y diplomas.
create table if not exists certificados (
  id     serial primary key,
  title  text not null,
  issuer text not null,
  fecha  text not null default '',
  link   text not null default '',
  image  text not null default '',
  orden  integer not null default 0
);

-- Imágenes subidas desde el admin (se guardan en la base, ya achicadas).
create table if not exists imagenes (
  id         serial primary key,
  mime       text  not null,
  data       bytea not null,
  created_at timestamptz not null default now()
);

-- Registro mínimo para limitar el spam del formulario de contacto.
create table if not exists contacto_log (
  id         serial primary key,
  ip_hash    text not null,
  created_at timestamptz not null default now()
);
create index if not exists contacto_log_ip_idx on contacto_log (ip_hash, created_at);

-- Seguridad (importante en Supabase):
-- Supabase expone por defecto las tablas del schema "public" mediante su API REST.
-- Esta plantilla se conecta directo a Postgres con DATABASE_URL, así que no la usa.
-- Activar RLS sin políticas cierra esa puerta; la conexión de la API no se ve afectada.
-- En Neon no hace ningún daño.
alter table config       enable row level security;
alter table perfil       enable row level security;
alter table idiomas      enable row level security;
alter table skills       enable row level security;
alter table proyectos    enable row level security;
alter table experiencia  enable row level security;
alter table certificados enable row level security;
alter table imagenes     enable row level security;
alter table contacto_log enable row level security;
