
BEGIN;

CREATE TABLE IF NOT EXISTS public.portfolio_imagenes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    portfolio_id UUID NOT NULL
        REFERENCES public.portfolios(id)
        ON DELETE CASCADE,

    mime TEXT NOT NULL
        CHECK (mime IN (
            'image/jpeg',
            'image/png',
            'image/webp'
        )),

    data BYTEA NOT NULL,

    tamano INTEGER NOT NULL
        CHECK (
            tamano > 0
            AND tamano <= 2097152
            AND tamano = octet_length(data)
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS portfolio_imagenes_idx
ON public.portfolio_imagenes(portfolio_id);

ALTER TABLE public.portfolio_imagenes
ENABLE ROW LEVEL SECURITY;

COMMIT;
