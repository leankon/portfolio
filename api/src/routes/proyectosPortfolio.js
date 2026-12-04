
import { Router } from "express";
import { pool } from "../db.js";
import { requerirUsuario } from "../authUsuario.js";
import { validar } from "../validar.js";
import { recursos } from "../recursos.js";
import { MAX_ELEMENTOS } from "./recursosPortfolio.js";
import { validarImagenPortfolio } from "../validarImagenPortfolio.js";

const router = Router();

router.use(requerirUsuario);

const uuidValido =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const campos = {
  ...recursos.proyectos.campos,
  image: {
    tipo: "imagen_portfolio",
    et: "La imagen",
  },
};

// Comprobar que el portfolio pertenece al usuario.
router.use("/:id/proyectos", async (req, res, next) => {
  const { id } = req.params;

  if (!uuidValido.test(id)) {
    return res.status(400).json({
      error: "Portfolio inválido.",
    });
  }

  const { rows } = await pool.query(
    `SELECT id FROM public.portfolios
     WHERE id = $1 AND owner_id = $2`,
    [id, req.usuario.id]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  res.set("Cache-Control", "no-store");
  next();
});

// Listar proyectos.
router.get("/:id/proyectos", async (req, res) => {
  const { rows } = await pool.query(
    `SELECT pp.*
     FROM public.portfolio_proyectos pp
     JOIN public.portfolios p ON p.id = pp.portfolio_id
     WHERE p.id = $1 AND p.owner_id = $2
     ORDER BY pp.orden, pp.created_at, pp.id`,
    [req.params.id, req.usuario.id]
  );

  res.json(rows);
});

// Crear proyecto.
router.post("/:id/proyectos", async (req, res) => {
  const { datos, error } = validar(
    req.body,
    campos,
    { crear: true }
  );

  if (error) {
    return res.status(400).json({ error });
  }

  const comprobacion = await validarImagenPortfolio(
    datos.image,
    req.params.id,
    req.usuario.id
  );

  if (!comprobacion.ok) {
    return res.status(400).json({
      error: comprobacion.error,
    });
  }

  const { rows: cuenta } = await pool.query(
    `SELECT count(*)::int AS total
     FROM public.portfolio_proyectos
     WHERE portfolio_id = $1`,
    [req.params.id]
  );

  if (cuenta[0].total >= MAX_ELEMENTOS) {
    return res.status(400).json({
      error: `Llegaste al máximo de ${MAX_ELEMENTOS} elementos en esta sección.`,
    });
  }

  const claves = Object.keys(datos);
  const valores = Object.values(datos);

  const parametros = claves
    .map((_, i) => `$${i + 3}`)
    .join(", ");

  const { rows } = await pool.query(
    `INSERT INTO public.portfolio_proyectos
       (portfolio_id, ${claves.join(", ")})
     SELECT p.id, ${parametros}
     FROM public.portfolios p
     WHERE p.id = $1 AND p.owner_id = $2
     RETURNING *`,
    [req.params.id, req.usuario.id, ...valores]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  res.status(201).json(rows[0]);
});

// Editar proyecto.
router.put("/:id/proyectos/:proyectoId", async (req, res) => {
  const { id, proyectoId } = req.params;

  if (!uuidValido.test(proyectoId)) {
    return res.status(400).json({
      error: "Proyecto inválido.",
    });
  }

  const { datos, error } = validar(
    req.body,
    campos,
    { crear: false }
  );

  if (error) {
    return res.status(400).json({ error });
  }

  const comprobacion = await validarImagenPortfolio(
    datos.image,
    id,
    req.usuario.id
  );

  if (!comprobacion.ok) {
    return res.status(400).json({
      error: comprobacion.error,
    });
  }

  const claves = Object.keys(datos);

  if (!claves.length) {
    return res.status(400).json({
      error: "No hay cambios para guardar.",
    });
  }

  const actualizar = claves
    .map((clave, i) => `${clave} = $${i + 4}`)
    .join(", ");

  const { rows } = await pool.query(
    `UPDATE public.portfolio_proyectos pp
     SET ${actualizar}
     FROM public.portfolios p
     WHERE pp.id = $1
       AND pp.portfolio_id = $2
       AND p.id = pp.portfolio_id
       AND p.owner_id = $3
     RETURNING pp.*`,
    [proyectoId, id, req.usuario.id, ...Object.values(datos)]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Proyecto no encontrado.",
    });
  }

  res.json(rows[0]);
});

// Eliminar proyecto.
router.delete("/:id/proyectos/:proyectoId", async (req, res) => {
  const { id, proyectoId } = req.params;

  if (!uuidValido.test(proyectoId)) {
    return res.status(400).json({
      error: "Proyecto inválido.",
    });
  }

  const resultado = await pool.query(
    `DELETE FROM public.portfolio_proyectos pp
     USING public.portfolios p
     WHERE pp.id = $1
       AND pp.portfolio_id = $2
       AND p.id = pp.portfolio_id
       AND p.owner_id = $3`,
    [proyectoId, id, req.usuario.id]
  );

  if (!resultado.rowCount) {
    return res.status(404).json({
      error: "Proyecto no encontrado.",
    });
  }

  res.status(204).end();
});

export default router;
