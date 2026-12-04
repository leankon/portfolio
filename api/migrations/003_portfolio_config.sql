
BEGIN;

CREATE TABLE IF NOT EXISTS public.portfolio_config (
    portfolio_id UUID PRIMARY KEY
        REFERENCES public.portfolios(id)
        ON DELETE CASCADE,

    color_principal TEXT NOT NULL DEFAULT '#5145E5'
        CHECK (color_principal ~ '^#[0-9A-Fa-f]{6}$'),

    tipografia TEXT NOT NULL DEFAULT 'Inter'
        CHECK (tipografia IN (
            'Inter', 'Roboto', 'Poppins', 'Montserrat'
        )),

    tema TEXT NOT NULL DEFAULT 'oscuro'
        CHECK (tema IN ('claro', 'oscuro', 'automatico')),

    idioma TEXT NOT NULL DEFAULT 'es'
        CHECK (idioma IN ('es', 'en')),

    secciones_visibles TEXT[] NOT NULL DEFAULT ARRAY[
        'proyectos',
        'skills',
        'idiomas',
        'experiencia',
        'certificados',
        'contacto'
    ],

    orden_secciones TEXT[] NOT NULL DEFAULT ARRAY[
        'proyectos',
        'skills',
        'idiomas',
        'experiencia',
        'certificados',
        'contacto'
    ],

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.portfolio_config
ENABLE ROW LEVEL SECURITY;

COMMIT;
