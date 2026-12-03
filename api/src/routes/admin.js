import { Router } from "express";
import { pool, enTransaccion } from "../db.js";
import { requerirAdmin } from "../auth.js";
import { validar } from "../validar.js";
import { recursos, perfilCampos } from "../recursos.js";
import { insertar } from "../crud.js";
import { leerTodo, validarConfig, guardarConfig, guardarPerfil } from "./sitio.js";
import { ejemplo } from "../ejemplo.js";

const router = Router();
router.use(requerirAdmin);

// GET /api/admin/check: el panel lo usa para saber si la clave es correcta.
router.get("/check", (_req, res) => {
  res.json({ ok: true });
});

// GET /api/admin/export: todos tus datos en un JSON (para hacer una copia de seguridad).
// Las imágenes subidas no van adentro del archivo: quedan guardadas en la base.
router.get("/export", async (_req, res) => {
  const todo = await leerTodo();
  const salida = {
    version: 1,
    config: {
      acento: todo.config.acento,
      secciones: todo.config.secciones,
      lenguajes_github: todo.config.lenguajes_github,
    },
    perfil: todo.perfil,
  };
  for (const nombre of Object.keys(recursos)) {
    salida[nombre] = todo[nombre].map(({ id, orden, ...resto }) => resto);
  }
  res.set("Content-Disposition", 'attachment; filename="portfolio-backup.json"');
  res.json(salida);
});

// Valida un archivo de importación completo antes de tocar la base.
function validarImportacion(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { error: "El archivo no tiene el formato esperado." };
  }
  const listas = {};
  for (const [nombre, recurso] of Object.entries(recursos)) {
    const lista = body[nombre] ?? [];
    if (!Array.isArray(lista) || lista.length > 500) {
      return { error: `"${nombre}" tiene que ser una lista.` };
    }
    listas[nombre] = [];
    for (let i = 0; i < lista.length; i++) {
      const { datos, error } = validar(lista[i], recurso.campos, { crear: true });
      if (error) return { error: `${nombre} #${i + 1}: ${error}` };
      listas[nombre].push(datos);
    }
  }

  let perfil;
  if (body.perfil !== undefined) {
    const r = validar(body.perfil, perfilCampos, { crear: false });
    if (r.error) return { error: `perfil: ${r.error}` };
    perfil = r.datos;
  }

  let config;
  if (body.config !== undefined) {
    const r = validarConfig(body.config);
    if (r.error) return { error: `config: ${r.error}` };
    config = r.datos;
  }

  return { listas, perfil, config };
}

// Reemplaza todo el contenido por el del archivo, de una sola vez: o entra todo o no entra nada.
async function importar(body) {
  const { listas, perfil, config, error } = validarImportacion(body);
  if (error) return { error };

  await enTransaccion(async (cliente) => {
    for (const [nombre, recurso] of Object.entries(recursos)) {
      await cliente.query(`delete from ${recurso.tabla}`);
      for (let i = 0; i < listas[nombre].length; i++) {
        await insertar(cliente, recurso, listas[nombre][i], i);
      }
    }
    if (perfil) {
      await cliente.query("delete from perfil");
      await guardarPerfil(cliente, perfil);
    }
    if (config) await guardarConfig(cliente, config);
  });
  return {};
}

// POST /api/admin/import
router.post("/import", async (req, res) => {
  const { error } = await importar(req.body);
  if (error) return res.status(400).json({ error });
  res.json(await leerTodo());
});

// POST /api/admin/ejemplo: reemplaza todo por datos de ejemplo.
router.post("/ejemplo", async (_req, res) => {
  const { error } = await importar(ejemplo);
  if (error) return res.status(500).json({ error });
  res.json(await leerTodo());
});

export default router;
