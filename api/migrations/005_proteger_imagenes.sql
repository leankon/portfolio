
BEGIN;

-- Permite relacionar cada imagen con su portfolio.
ALTER TABLE public.portfolio_imagenes
ADD CONSTRAINT imagen_portfolio_id_unico
UNIQUE (portfolio_id, id);

-- FOTO DE PERFIL

ALTER TABLE public.portfolio_perfil
ADD COLUMN imagen_archivo_id uuid
GENERATED ALWAYS AS (
  substring(
    foto FROM
    '^/api/portfolios/[0-9a-f-]{36}/imagenes/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$'
  )::uuid
) STORED;

ALTER TABLE public.portfolio_perfil
ADD CONSTRAINT perfil_imagen_fk
FOREIGN KEY (portfolio_id, imagen_archivo_id)
REFERENCES public.portfolio_imagenes (portfolio_id, id)
ON DELETE NO ACTION
DEFERRABLE INITIALLY DEFERRED;

-- IMÁGENES DE PROYECTOS

ALTER TABLE public.portfolio_proyectos
ADD COLUMN imagen_archivo_id uuid
GENERATED ALWAYS AS (
  substring(
    image FROM
    '^/api/portfolios/[0-9a-f-]{36}/imagenes/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$'
  )::uuid
) STORED;

ALTER TABLE public.portfolio_proyectos
ADD CONSTRAINT proyecto_imagen_fk
FOREIGN KEY (portfolio_id, imagen_archivo_id)
REFERENCES public.portfolio_imagenes (portfolio_id, id)
ON DELETE NO ACTION
DEFERRABLE INITIALLY DEFERRED;

-- IMÁGENES DE CERTIFICADOS

ALTER TABLE public.portfolio_certificados
ADD COLUMN imagen_archivo_id uuid
GENERATED ALWAYS AS (
  substring(
    image FROM
    '^/api/portfolios/[0-9a-f-]{36}/imagenes/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$'
  )::uuid
) STORED;

ALTER TABLE public.portfolio_certificados
ADD CONSTRAINT certificado_imagen_fk
FOREIGN KEY (portfolio_id, imagen_archivo_id)
REFERENCES public.portfolio_imagenes (portfolio_id, id)
ON DELETE NO ACTION
DEFERRABLE INITIALLY DEFERRED;

-- Verificar que las rutas internas correspondan
-- al portfolio propietario.

ALTER TABLE public.portfolio_perfil
ADD CONSTRAINT perfil_imagen_ruta_valida
CHECK (
  imagen_archivo_id IS NULL
  OR foto = '/api/portfolios/' || portfolio_id::text
    || '/imagenes/' || imagen_archivo_id::text
);

ALTER TABLE public.portfolio_proyectos
ADD CONSTRAINT proyecto_imagen_ruta_valida
CHECK (
  imagen_archivo_id IS NULL
  OR image = '/api/portfolios/' || portfolio_id::text
    || '/imagenes/' || imagen_archivo_id::text
);

ALTER TABLE public.portfolio_certificados
ADD CONSTRAINT certificado_imagen_ruta_valida
CHECK (
  imagen_archivo_id IS NULL
  OR image = '/api/portfolios/' || portfolio_id::text
    || '/imagenes/' || imagen_archivo_id::text
);

-- Índices para acelerar las comprobaciones.

CREATE INDEX IF NOT EXISTS perfil_imagen_archivo_idx
ON public.portfolio_perfil (portfolio_id, imagen_archivo_id);

CREATE INDEX IF NOT EXISTS proyecto_imagen_archivo_idx
ON public.portfolio_proyectos (portfolio_id, imagen_archivo_id);

CREATE INDEX IF NOT EXISTS certificado_imagen_archivo_idx
ON public.portfolio_certificados (portfolio_id, imagen_archivo_id);

COMMIT;
