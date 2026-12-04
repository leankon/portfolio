
import express, { Router } from "express";
import { pool } from "../db.js";
import { requerirUsuario } from "../authUsuario.js";

const router = Router();

const TIPOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_IMAGENES = 30;
const MAX_BYTES = 20 * 1024 * 1024;

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function imagenValida(mime, buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return false;
  }

  switch (mime) {
    case "image/jpeg":
      return (
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
      );

    case "image/png":
      return buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      );

    case "image/webp":
      return (
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
      );

    default:
      return false;
  }
}

// Subir imagen.
router.post(
  "/:id/imagenes",
  requerirUsuario,
  express.raw({ type: TIPOS, limit: "2mb" }),
  async (req, res) => {
    const { id } = req.params;

    if (!UUID.test(id)) {
      return res.status(400).json({
        error: "Portfolio inválido.",
      });
    }

    const mime = req.get("content-type")
      ?.split(";")[0].trim();

    const data = req.body;

    if (!TIPOS.includes(mime) || !imagenValida(mime, data)) {
      return res.status(400).json({
        error: "La imagen no es válida.",
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const propietario = await client.query(
        `SELECT id
         FROM public.portfolios
         WHERE id = $1 AND owner_id = $2
         FOR UPDATE`,
        [id, req.usuario.id]
      );

      if (!propietario.rows.length) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          error: "Portfolio no encontrado.",
        });
      }

      const { rows: uso } = await client.query(
        `SELECT count(*)::int AS cantidad,
                COALESCE(SUM(tamano), 0) AS bytes
         FROM public.portfolio_imagenes
         WHERE portfolio_id = $1`,
        [id]
      );

      if (
        uso[0].cantidad >= MAX_IMAGENES ||
        Number(uso[0].bytes) + data.length > MAX_BYTES
      ) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          error: "Alcanzaste el límite de almacenamiento.",
        });
      }

      const { rows } = await client.query(
        `INSERT INTO public.portfolio_imagenes
           (portfolio_id, mime, data, tamano)
         VALUES ($1, $2, $3, $4)
         RETURNING id, mime, tamano`,
        [id, mime, data, data.length]
      );

      await client.query("COMMIT");

      res.status(201).json({
        ...rows[0],
        url: `/api/portfolios/${id}/imagenes/${rows[0].id}`,
      });

    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
);

// Consultar imágenes propias.
router.get(
  "/:id/imagenes",
  requerirUsuario,
  async (req, res) => {
    const { id } = req.params;

    if (!UUID.test(id)) {
      return res.status(400).json({
        error: "Portfolio inválido.",
      });
    }

    const propietario = await pool.query(
      `SELECT id
       FROM public.portfolios
       WHERE id = $1 AND owner_id = $2`,
      [id, req.usuario.id]
    );

    if (!propietario.rows.length) {
      return res.status(404).json({
        error: "Portfolio no encontrado.",
      });
    }

   
const { rows } = await pool.query(
  `SELECT
     i.id,
     i.mime,
     i.tamano,
     i.created_at,
     (
       EXISTS (
         SELECT 1
         FROM public.portfolio_perfil p
         WHERE p.portfolio_id = i.portfolio_id
           AND p.imagen_archivo_id = i.id
       )
       OR EXISTS (
         SELECT 1
         FROM public.portfolio_proyectos p
         WHERE p.portfolio_id = i.portfolio_id
           AND p.imagen_archivo_id = i.id
       )
       OR EXISTS (
         SELECT 1
         FROM public.portfolio_certificados c
         WHERE c.portfolio_id = i.portfolio_id
           AND c.imagen_archivo_id = i.id
       )
     ) AS en_uso
   FROM public.portfolio_imagenes i
   WHERE i.portfolio_id = $1
   ORDER BY i.created_at DESC`,
  [id]
);


    res.set("Cache-Control", "no-store");

    res.json(
      rows.map((imagen) => ({
        ...imagen,
        url: `/api/portfolios/${id}/imagenes/${imagen.id}`,
      }))
    );
  }
);

// Ver una imagen privada desde el editor.
router.get(
  "/:id/imagenes/:imagenId",
  requerirUsuario,
  async (req, res) => {
    const { id, imagenId } = req.params;

    if (!UUID.test(id) || !UUID.test(imagenId)) {
      return res.status(404).end();
    }

    const { rows } = await pool.query(
      `SELECT i.mime, i.data
       FROM public.portfolio_imagenes i
       JOIN public.portfolios p
         ON p.id = i.portfolio_id
       WHERE i.id = $1
         AND p.id = $2
         AND p.owner_id = $3`,
      [imagenId, id, req.usuario.id]
    );

    if (!rows.length) {
      return res.status(404).end();
    }

    res.set({
      "Content-Type": rows[0].mime,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "cross-origin",
    });

    res.send(rows[0].data);
  }
);

// Eliminar una imagen que no esté en uso.
router.delete(
  "/:id/imagenes/:imagenId",
  requerirUsuario,
  async (req, res) => {
    const { id, imagenId } = req.params;

    if (!UUID.test(id) || !UUID.test(imagenId)) {
      return res.status(400).json({
        error: "Imagen inválida.",
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const propietario = await client.query(
        `SELECT id
         FROM public.portfolios
         WHERE id = $1 AND owner_id = $2
         FOR UPDATE`,
        [id, req.usuario.id]
      );

      if (!propietario.rows.length) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          error: "Portfolio no encontrado.",
        });
      }

      const imagen = await client.query(
        `SELECT id
         FROM public.portfolio_imagenes
         WHERE id = $1 AND portfolio_id = $2`,
        [imagenId, id]
      );

      if (!imagen.rows.length) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          error: "Imagen no encontrada.",
        });
      }

      const { rows: referencias } = await client.query(
        `SELECT (
          EXISTS (
            SELECT 1
            FROM public.portfolio_perfil
            WHERE portfolio_id = $1
              AND imagen_archivo_id = $2
          )
          OR EXISTS (
            SELECT 1
            FROM public.portfolio_proyectos
            WHERE portfolio_id = $1
              AND imagen_archivo_id = $2
          )
          OR EXISTS (
            SELECT 1
            FROM public.portfolio_certificados
            WHERE portfolio_id = $1
              AND imagen_archivo_id = $2
          )
        ) AS en_uso`,
        [id, imagenId]
      );

      if (referencias[0].en_uso) {
        await client.query("ROLLBACK");

        return res.status(409).json({
          error: "La imagen está siendo utilizada.",
        });
      }

      await client.query(
        `DELETE FROM public.portfolio_imagenes
         WHERE id = $1 AND portfolio_id = $2`,
        [imagenId, id]
      );

      await client.query("COMMIT");

      return res.json({
        ok: true,
        mensaje: "Imagen eliminada correctamente.",
      });

    } catch (error) {
      await client.query("ROLLBACK");

      if (error.code === "23503") {
        return res.status(409).json({
          error: "La imagen está siendo utilizada.",
        });
      }

      throw error;

    } finally {
      client.release();
    }
  }
);

export default router;

