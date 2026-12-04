
import { Router } from "express";
import { pool } from "../db.js";
import { requerirUsuario } from "../authUsuario.js";

// Máximo de portfolios por usuario.
export const MAX_PORTFOLIOS = 10;

const router = Router();

router.use(requerirUsuario);

// Identificar al usuario.
router.get("/me", (req, res) => {
  res.json({
    id: req.usuario.id,
    autenticado: true,
  });
});

// Listar los portfolios propios.
router.get("/", async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, slug, publicado, plantilla,
            created_at, updated_at
     FROM public.portfolios
     WHERE owner_id = $1
     ORDER BY created_at DESC`,
    [req.usuario.id]
  );

  res.json(rows);
});

// Crear un portfolio.
router.post("/", async (req, res) => {
  const slug =
    typeof req.body?.slug === "string"
      ? req.body.slug.trim().toLowerCase()
      : "";

  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug)) {
    return res.status(400).json({
      error: "El nombre debe tener entre 3 y 40 caracteres, usando letras, números o guiones.",
    });
  }

  const reservados = [
    "admin",
    "api",
    "login",
    "registro",
    "verificar",
    "dashboard",
    "cv",
    "config",
    "settings",
    "porplate",
  ];

  if (reservados.includes(slug)) {
    return res.status(400).json({
      error: "Este nombre está reservado.",
    });
  }

  const { rows: cuenta } = await pool.query(
    "SELECT count(*)::int AS total FROM public.portfolios WHERE owner_id = $1",
    [req.usuario.id]
  );

  if (cuenta[0].total >= MAX_PORTFOLIOS) {
    return res.status(400).json({
      error: `Podés tener hasta ${MAX_PORTFOLIOS} portfolios.`,
    });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO public.portfolios (slug, owner_id)
       VALUES ($1, $2)
       RETURNING id, slug, publicado, plantilla,
                 created_at, updated_at`,
      [slug, req.usuario.id]
    );

    return res.status(201).json(rows[0]);

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: "Ese nombre de portfolio ya está ocupado.",
      });
    }

    throw error;
  }
});

export default router;
