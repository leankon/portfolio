import { Router } from "express";
import { pool } from "../db.js";
import { requerirAdmin } from "../auth.js";
import { validar } from "../validar.js";
import { recursos, perfilCampos, SECCIONES } from "../recursos.js";
import { columnasDe } from "../crud.js";

const COLUMNAS_PERFIL = Object.keys(perfilCampos).join(", ");

const CONFIG_POR_DEFECTO = {
  acento: "#4f46e5",
  secciones: Object.fromEntries(SECCIONES.map((s) => [s, true])),
  lenguajes_github: [],
  lenguajes_github_actualizado: null,
};

// ---------- Config ----------

// Valida los ajustes del sitio. Devuelve { datos } o { error }.
export function validarConfig(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { error: "La configuración tiene que ser un objeto." };
  }
  const datos = {};

  if (body.acento !== undefined) {
    if (typeof body.acento !== "string" || !/^#[0-9a-fA-F]{6}$/.test(body.acento)) {
      return { error: "El color tiene que ser un código como #4f46e5." };
    }
    datos.acento = body.acento.toLowerCase();
  }

  if (body.secciones !== undefined) {
    const s = body.secciones;
    if (s === null || typeof s !== "object" || Array.isArray(s)) {
      return { error: "secciones tiene que ser un objeto." };
    }
    datos.secciones = {};
    for (const nombre of SECCIONES) {
      if (s[nombre] === undefined) continue;
      if (typeof s[nombre] !== "boolean") {
        return { error: `La sección ${nombre} tiene que ser verdadero o falso.` };
      }
      datos.secciones[nombre] = s[nombre];
    }
  }

  if (body.lenguajes_github !== undefined) {
    const l = body.lenguajes_github;
    if (!Array.isArray(l) || l.length > 12) {
      return { error: "lenguajes_github tiene que ser una lista de hasta 12 elementos." };
    }
    datos.lenguajes_github = [];
    for (const item of l) {
      const ok =
        item &&
        typeof item.nombre === "string" &&
        item.nombre.length > 0 &&
        item.nombre.length <= 40 &&
        Number.isInteger(item.repos) &&
        item.repos >= 0 &&
        typeof item.porcentaje === "number" &&
        item.porcentaje >= 0 &&
        item.porcentaje <= 100;
      if (!ok) return { error: "Un lenguaje de GitHub tiene datos inválidos." };
      datos.lenguajes_github.push({
        nombre: item.nombre,
        repos: item.repos,
        porcentaje: Math.round(item.porcentaje * 10) / 10,
      });
    }
  }

  return { datos };
}

export async function guardarConfig(cliente, datos) {
  await cliente.query("insert into config (id) values (1) on conflict (id) do nothing");

  const sets = [];
  const valores = [];
  if (datos.acento !== undefined) {
    valores.push(datos.acento);
    sets.push(`acento = $${valores.length}`);
  }
  if (datos.secciones !== undefined) {
    valores.push(JSON.stringify(datos.secciones));
    // Se mezcla con lo que ya había: mandar una sola sección no apaga las demás.
    sets.push(`secciones = config.secciones || $${valores.length}::jsonb`);
  }
  if (datos.lenguajes_github !== undefined) {
    valores.push(JSON.stringify(datos.lenguajes_github));
    sets.push(
      `lenguajes_github = $${valores.length}::jsonb, lenguajes_github_actualizado = now()`
    );
  }
  if (sets.length > 0) {
    await cliente.query(`update config set ${sets.join(", ")} where id = 1`, valores);
  }
}

// ---------- Perfil ----------

export async function guardarPerfil(cliente, datos) {
  const cols = Object.keys(datos);
  if (cols.length === 0) {
    await cliente.query("insert into perfil (id) values (1) on conflict (id) do nothing");
    return;
  }
  const marcas = cols.map((_, i) => `$${i + 1}`);
  const actualizar = cols.map((c) => `${c} = excluded.${c}`).join(", ");
  await cliente.query(
    `insert into perfil (id, ${cols.join(", ")}) values (1, ${marcas.join(", ")})
     on conflict (id) do update set ${actualizar}`,
    Object.values(datos)
  );
}

// ---------- Lectura de todo el sitio ----------

export async function leerTodo() {
  const entradas = Object.entries(recursos);
  const [config, perfil, ...listas] = await Promise.all([
    pool.query(
      "select acento, secciones, lenguajes_github, lenguajes_github_actualizado from config where id = 1"
    ),
    pool.query(`select ${COLUMNAS_PERFIL} from perfil where id = 1`),
    ...entradas.map(([, r]) =>
      pool.query(`select ${columnasDe(r)} from ${r.tabla} order by orden, id`)
    ),
  ]);

  const sitio = {
    config: config.rows[0]
      ? { ...CONFIG_POR_DEFECTO, ...config.rows[0] }
      : CONFIG_POR_DEFECTO,
    perfil: perfil.rows[0] ?? validar({ nombre: "Tu nombre" }, perfilCampos, { crear: false }).datos,
  };
  entradas.forEach(([nombre], i) => {
    sitio[nombre] = listas[i].rows;
  });
  return sitio;
}

// ---------- Rutas ----------

const router = Router();

// Todo lo que necesita la página pública, en un solo pedido.
router.get("/sitio", async (_req, res) => {
  res.json(await leerTodo());
});

router.put("/perfil", requerirAdmin, async (req, res) => {
  const { datos, error } = validar(req.body, perfilCampos, { crear: false });
  if (error) return res.status(400).json({ error });
  await guardarPerfil(pool, datos);
  const { rows } = await pool.query(`select ${COLUMNAS_PERFIL} from perfil where id = 1`);
  res.json(rows[0]);
});

router.put("/config", requerirAdmin, async (req, res) => {
  const { datos, error } = validarConfig(req.body);
  if (error) return res.status(400).json({ error });
  await guardarConfig(pool, datos);
  res.json((await leerTodo()).config);
});

export default router;
