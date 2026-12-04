
import { Router } from "express";
import { pool } from "../db.js";
import { requerirUsuario } from "../authUsuario.js";

const router = Router();

router.use(requerirUsuario);

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SECCIONES = [
  "proyectos",
  "skills",
  "idiomas",
  "experiencia",
  "certificados",
  "contacto",
];

const DEFAULTS = {
  color_principal: "#5145E5",
  tipografia: "Inter",
  tema: "oscuro",
  idioma: "es",
  secciones_visibles: SECCIONES,
  orden_secciones: SECCIONES,
};

function listaValida(lista) {
  return (
    Array.isArray(lista) &&
    lista.every((s) => SECCIONES.includes(s)) &&
    new Set(lista).size === lista.length
  );
}

// Obtener configuración.
router.get("/:id/config", async (req, res) => {
  const { id } = req.params;

  if (!UUID.test(id)) {
    return res.status(400).json({
      error: "Portfolio inválido.",
    });
  }

  const { rows } = await pool.query(
    `SELECT p.id AS portfolio_id,
            c.color_principal,
            c.tipografia,
            c.tema,
            c.idioma,
            c.secciones_visibles,
            c.orden_secciones
     FROM public.portfolios p
     LEFT JOIN public.portfolio_config c
       ON c.portfolio_id = p.id
     WHERE p.id = $1 AND p.owner_id = $2`,
    [id, req.usuario.id]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  const config = { ...DEFAULTS };

  for (const clave of Object.keys(DEFAULTS)) {
    if (rows[0][clave] !== null) {
      config[clave] = rows[0][clave];
    }
  }

  res.set("Cache-Control", "no-store");
  res.json(config);
});

// Guardar configuración.
router.put("/:id/config", async (req, res) => {
  const { id } = req.params;

  if (!UUID.test(id)) {
    return res.status(400).json({
      error: "Portfolio inválido.",
    });
  }

  const {
    color_principal,
    tipografia,
    tema,
    idioma,
    secciones_visibles,
    orden_secciones,
  } = req.body ?? {};

  if (
    typeof color_principal !== "string" ||
    !/^#[0-9A-Fa-f]{6}$/.test(color_principal)
  ) {
    return res.status(400).json({
      error: "Color inválido.",
    });
  }

  if (
    !["Inter", "Roboto", "Poppins", "Montserrat"]
      .includes(tipografia)
  ) {
    return res.status(400).json({
      error: "Tipografía inválida.",
    });
  }

  if (!["claro", "oscuro", "automatico"].includes(tema)) {
    return res.status(400).json({
      error: "Tema inválido.",
    });
  }

  if (!["es", "en"].includes(idioma)) {
    return res.status(400).json({
      error: "Idioma inválido.",
    });
  }

  if (
    !listaValida(secciones_visibles) ||
    !listaValida(orden_secciones) ||
    orden_secciones.length !== SECCIONES.length
  ) {
    return res.status(400).json({
      error: "Configuración de secciones inválida.",
    });
  }

  const { rows } = await pool.query(
    `INSERT INTO public.portfolio_config (
       portfolio_id,
       color_principal,
       tipografia,
       tema,
       idioma,
       secciones_visibles,
       orden_secciones
     )
     SELECT p.id, $3, $4, $5, $6, $7, $8
     FROM public.portfolios p
     WHERE p.id = $1 AND p.owner_id = $2

     ON CONFLICT (portfolio_id)
     DO UPDATE SET
       color_principal = EXCLUDED.color_principal,
       tipografia = EXCLUDED.tipografia,
       tema = EXCLUDED.tema,
       idioma = EXCLUDED.idioma,
       secciones_visibles = EXCLUDED.secciones_visibles,
       orden_secciones = EXCLUDED.orden_secciones,
       updated_at = NOW()

     RETURNING *`,
    [
      id,
      req.usuario.id,
      color_principal,
      tipografia,
      tema,
      idioma,
      secciones_visibles,
      orden_secciones,
    ]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  res.json(rows[0]);
});

export default router;
