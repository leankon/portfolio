
import { Router } from "express";
import { pool } from "../db.js";
import { requerirUsuario } from "../authUsuario.js";
import { validar } from "../validar.js";
import { recursos } from "../recursos.js";
import { validarImagenPortfolio } from "../validarImagenPortfolio.js";

const uuidValido =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const MAX_ELEMENTOS = 200;

// Los certificados admiten imágenes propias y externas.
const sobrescribir = {
  certificados: {
    image: {
      tipo: "imagen_portfolio",
      et: "La imagen",
    },
  },
};

function crearRutas(nombre) {
  const tabla = `public.portfolio_${nombre}`;

  const campos = {
    ...recursos[nombre].campos,
    ...sobrescribir[nombre],
  };

  const router = Router();

  router.use(requerirUsuario);

  // Comprobar la propiedad del portfolio.
  router.use(`/:id/${nombre}`, async (req, res, next) => {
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

  // Listar elementos.
  router.get(`/:id/${nombre}`, async (req, res) => {
    const { rows } = await pool.query(
      `SELECT * FROM ${tabla}
       WHERE portfolio_id = $1
       ORDER BY orden, created_at, id`,
      [req.params.id]
    );

    res.json(rows);
  });

  // Crear elementos.
  router.post(`/:id/${nombre}`, async (req, res) => {
    const { datos, error } = validar(
      req.body,
      campos,
      { crear: true }
    );

    if (error) {
      return res.status(400).json({ error });
    }

    if (nombre === "certificados") {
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
    }

    const { rows: cuenta } = await pool.query(
      `SELECT count(*)::int AS total
       FROM ${tabla}
       WHERE portfolio_id = $1`,
      [req.params.id]
    );

    if (cuenta[0].total >= MAX_ELEMENTOS) {
      return res.status(400).json({
        error: `Llegaste al máximo de ${MAX_ELEMENTOS} elementos en esta sección.`,
      });
    }

    const claves = Object.keys(datos);

    const parametros = claves
      .map((_, i) => `$${i + 2}`)
      .join(", ");

    const { rows } = await pool.query(
      `INSERT INTO ${tabla}
       (portfolio_id${claves.length ? ", " + claves.join(", ") : ""})
       VALUES ($1${claves.length ? ", " + parametros : ""})
       RETURNING *`,
      [req.params.id, ...Object.values(datos)]
    );

    res.status(201).json(rows[0]);
  });

  // Editar elementos.
  router.put(`/:id/${nombre}/:itemId`, async (req, res) => {
    const { id, itemId } = req.params;

    if (!uuidValido.test(itemId)) {
      return res.status(400).json({
        error: "Elemento inválido.",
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

    if (nombre === "certificados") {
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
    }

    const claves = Object.keys(datos);

    if (!claves.length) {
      return res.status(400).json({
        error: "No hay cambios para guardar.",
      });
    }

    const actualizar = claves
      .map((c, i) => `${c} = $${i + 3}`)
      .join(", ");

    const { rows } = await pool.query(
      `UPDATE ${tabla}
       SET ${actualizar}
       WHERE id = $1 AND portfolio_id = $2
       RETURNING *`,
      [itemId, id, ...Object.values(datos)]
    );

    if (!rows.length) {
      return res.status(404).json({
        error: "Elemento no encontrado.",
      });
    }

    res.json(rows[0]);
  });

  // Eliminar elementos.
  router.delete(`/:id/${nombre}/:itemId`, async (req, res) => {
    const { id, itemId } = req.params;

    if (!uuidValido.test(itemId)) {
      return res.status(400).json({
        error: "Elemento inválido.",
      });
    }

    const resultado = await pool.query(
      `DELETE FROM ${tabla}
       WHERE id = $1 AND portfolio_id = $2`,
      [itemId, id]
    );

    if (!resultado.rowCount) {
      return res.status(404).json({
        error: "Elemento no encontrado.",
      });
    }

    res.status(204).end();
  });

  return router;
}

export const NOMBRES_SECCIONES = [
  "skills",
  "idiomas",
  "experiencia",
  "certificados",
];

export const routersSecciones =
  NOMBRES_SECCIONES.map(crearRutas);
