import express, { Router } from "express";
import { pool } from "../db.js";
import { requerirAdmin } from "../auth.js";
import { leerId } from "../validar.js";

const router = Router();

// SVG no se acepta a propósito: puede traer scripts.
const TIPOS = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Verifica los primeros bytes del archivo, para no confiar solo en lo que dice el header.
function coincideConElTipo(mime, b) {
  switch (mime) {
    case "image/jpeg":
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case "image/png":
      return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    case "image/webp":
      return b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP";
    case "image/gif":
      return b.toString("ascii", 0, 4) === "GIF8";
    default:
      return false;
  }
}

// POST /api/imagenes  (el cuerpo es la imagen tal cual; el admin la achica antes de mandarla)
router.post(
  "/",
  requerirAdmin,
  express.raw({ type: TIPOS, limit: "4mb" }),
  async (req, res) => {
    const mime = req.get("content-type")?.split(";")[0].trim();
    const cuerpo = req.body;
    if (!TIPOS.includes(mime) || !Buffer.isBuffer(cuerpo) || cuerpo.length < 12) {
      return res.status(400).json({ error: "Mandá una imagen JPG, PNG, WebP o GIF." });
    }
    if (!coincideConElTipo(mime, cuerpo)) {
      return res.status(400).json({ error: "El archivo no es una imagen válida." });
    }
    const { rows } = await pool.query(
      "insert into imagenes (mime, data) values ($1, $2) returning id",
      [mime, cuerpo]
    );
    res.status(201).json({ url: `/api/imagenes/${rows[0].id}` });
  }
);

// GET /api/imagenes/:id  (público; las imágenes nunca cambian, así que se cachean un año)
router.get("/:id", async (req, res) => {
  const id = leerId(req.params.id);
  if (id === null) return res.status(404).json({ error: "No encontrada." });

  const { rows } = await pool.query("select mime, data from imagenes where id = $1", [id]);
  if (rows.length === 0) return res.status(404).json({ error: "No encontrada." });

  res.set({
    "Content-Type": rows[0].mime,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "cross-origin",
  });
  res.send(rows[0].data);
});

// DELETE /api/imagenes/:id
router.delete("/:id", requerirAdmin, async (req, res) => {
  const id = leerId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Id inválido." });
  await pool.query("delete from imagenes where id = $1", [id]);
  res.status(204).end();
});

export default router;
