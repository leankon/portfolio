
import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

router.get("/:slug", async (req, res) => {
  const slug = req.params.slug.toLowerCase();

  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug)) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  res.set("Cache-Control", "no-store");

  const { rows } = await pool.query(
    `SELECT
       p.slug,
       p.plantilla,
       jsonb_build_object(
         'nombre', pf.nombre,
         'rol_es', pf.rol_es,
         'rol_en', pf.rol_en,
         'bio_es', pf.bio_es,
         'bio_en', pf.bio_en,
         'ubicacion', pf.ubicacion,
         'foto', pf.foto,
         'disponible', pf.disponible
       ) AS perfil,

       jsonb_build_object(
         'color_principal', COALESCE(c.color_principal, '#5145E5'),
         'tipografia', COALESCE(c.tipografia, 'Inter'),
         'tema', COALESCE(c.tema, 'oscuro'),
         'idioma', COALESCE(c.idioma, 'es'),
         'secciones_visibles', COALESCE(c.secciones_visibles,
           ARRAY['proyectos','skills','idiomas','experiencia','certificados','contacto']),
         'orden_secciones', COALESCE(c.orden_secciones,
           ARRAY['proyectos','skills','idiomas','experiencia','certificados','contacto'])
       ) AS config,

       CASE WHEN 'proyectos' = ANY(
         COALESCE(c.secciones_visibles, ARRAY['proyectos'])
       ) THEN COALESCE((
         SELECT jsonb_agg(to_jsonb(pr) - 'portfolio_id' - 'id' - 'created_at'
           ORDER BY pr.orden, pr.created_at)
         FROM public.portfolio_proyectos pr
         WHERE pr.portfolio_id = p.id
       ), '[]'::jsonb) ELSE '[]'::jsonb END AS proyectos,

       CASE WHEN 'skills' = ANY(
         COALESCE(c.secciones_visibles, ARRAY['skills'])
       ) THEN COALESCE((
         SELECT jsonb_agg(to_jsonb(s) - 'portfolio_id' - 'id' - 'created_at'
           ORDER BY s.orden, s.created_at)
         FROM public.portfolio_skills s
         WHERE s.portfolio_id = p.id
       ), '[]'::jsonb) ELSE '[]'::jsonb END AS skills,

       CASE WHEN 'idiomas' = ANY(
         COALESCE(c.secciones_visibles, ARRAY['idiomas'])
       ) THEN COALESCE((
         SELECT jsonb_agg(to_jsonb(i) - 'portfolio_id' - 'id' - 'created_at'
           ORDER BY i.orden, i.created_at)
         FROM public.portfolio_idiomas i
         WHERE i.portfolio_id = p.id
       ), '[]'::jsonb) ELSE '[]'::jsonb END AS idiomas,

       CASE WHEN 'experiencia' = ANY(
         COALESCE(c.secciones_visibles, ARRAY['experiencia'])
       ) THEN COALESCE((
         SELECT jsonb_agg(to_jsonb(e) - 'portfolio_id' - 'id' - 'created_at'
           ORDER BY e.orden, e.created_at)
         FROM public.portfolio_experiencia e
         WHERE e.portfolio_id = p.id
       ), '[]'::jsonb) ELSE '[]'::jsonb END AS experiencia,

       CASE WHEN 'certificados' = ANY(
         COALESCE(c.secciones_visibles, ARRAY['certificados'])
       ) THEN COALESCE((
         SELECT jsonb_agg(to_jsonb(ce) - 'portfolio_id' - 'id' - 'created_at'
           ORDER BY ce.orden, ce.created_at)
         FROM public.portfolio_certificados ce
         WHERE ce.portfolio_id = p.id
       ), '[]'::jsonb) ELSE '[]'::jsonb END AS certificados,

       CASE WHEN 'contacto' = ANY(
         COALESCE(c.secciones_visibles, ARRAY['contacto'])
       ) THEN jsonb_build_object(
         'email', pf.email,
         'github', pf.github,
         'linkedin', pf.linkedin,
         'twitter', pf.twitter,
         'sitio', pf.sitio
       ) ELSE NULL END AS contacto

     FROM public.portfolios p
     JOIN public.portfolio_perfil pf
       ON pf.portfolio_id = p.id
     LEFT JOIN public.portfolio_config c
       ON c.portfolio_id = p.id

     WHERE p.slug = $1
       AND p.publicado = TRUE`,

    [slug]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  res.json(rows[0]);
});

router.get("/:slug/imagenes/:imagenId", async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  const { imagenId } = req.params;

  const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (
    !UUID.test(imagenId) ||
    !/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug)
  ) {
    return res.status(404).end();
  }

  const { rows } = await pool.query(
    `SELECT i.mime, i.data
     FROM public.portfolio_imagenes i
     JOIN public.portfolios p
       ON p.id = i.portfolio_id
     LEFT JOIN public.portfolio_config c
       ON c.portfolio_id = p.id
     WHERE p.slug = $1
       AND i.id = $2
       AND p.publicado = TRUE
       AND (
         EXISTS (
           SELECT 1
           FROM public.portfolio_perfil pf
           WHERE pf.portfolio_id = p.id
             AND pf.foto =
               '/api/portfolios/' || p.id::text ||
               '/imagenes/' || i.id::text
         )
         OR (
           'proyectos' = ANY(
             COALESCE(
               c.secciones_visibles,
               ARRAY['proyectos']
             )
           )
           AND EXISTS (
             SELECT 1
             FROM public.portfolio_proyectos pr
             WHERE pr.portfolio_id = p.id
               AND pr.image =
                 '/api/portfolios/' || p.id::text ||
                 '/imagenes/' || i.id::text
           )
         )
         OR (
           'certificados' = ANY(
             COALESCE(
               c.secciones_visibles,
               ARRAY['certificados']
             )
           )
           AND EXISTS (
             SELECT 1
             FROM public.portfolio_certificados ce
             WHERE ce.portfolio_id = p.id
               AND ce.image =
                 '/api/portfolios/' || p.id::text ||
                 '/imagenes/' || i.id::text
           )
         )
       )`,
    [slug, imagenId]
  );

  if (!rows.length) {
    return res.status(404).end();
  }

  res.set({
    "Content-Type": rows[0].mime,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "cross-origin",
  });

  res.send(rows[0].data);
});

export default router;
