import { Router } from "express";
import { pool, enTransaccion } from "./db.js";
import { requerirAdmin } from "./auth.js";
import { validar, leerId } from "./validar.js";

// Los nombres de tabla y de columna salen siempre de recursos.js (nunca del pedido),
// así que se pueden armar dentro del SQL sin riesgo de inyección. Los valores van como parámetros.

export function columnasDe(recurso) {
  return ["id", ...Object.keys(recurso.campos), "orden"].join(", ");
}

// Inserta una fila al final del orden. Sirve también para importar.
export async function insertar(cliente, recurso, datos, orden = null) {
  const cols = Object.keys(datos);
  const valores = Object.values(datos);
  const marcas = cols.map((_, i) => `$${i + 1}`);
  const posicion =
    orden === null
      ? `(select coalesce(max(orden) + 1, 0) from ${recurso.tabla})`
      : `$${cols.length + 1}`;
  if (orden !== null) valores.push(orden);

  const { rows } = await cliente.query(
    `insert into ${recurso.tabla} (${cols.join(", ")}, orden)
     values (${marcas.join(", ")}, ${posicion})
     returning ${columnasDe(recurso)}`,
    valores
  );
  return rows[0];
}

export function crearCrud(recurso) {
  const router = Router();
  const { tabla, campos } = recurso;
  const columnas = columnasDe(recurso);

  // GET: público
  router.get("/", async (_req, res) => {
    const { rows } = await pool.query(
      `select ${columnas} from ${tabla} order by orden, id`
    );
    res.json(rows);
  });

  // POST: crear
  router.post("/", requerirAdmin, async (req, res) => {
    const { datos, error } = validar(req.body, campos, { crear: true });
    if (error) return res.status(400).json({ error });
    const fila = await insertar(pool, recurso, datos);
    res.status(201).json(fila);
  });

  // PUT /orden: guardar el orden. Tiene que ir antes de /:id.
  router.put("/orden", requerirAdmin, async (req, res) => {
    const ids = req.body?.ids;
    if (
      !Array.isArray(ids) ||
      ids.length > 500 ||
      !ids.every((id) => Number.isInteger(id) && id > 0)
    ) {
      return res.status(400).json({ error: "ids tiene que ser una lista de números." });
    }
    await enTransaccion(async (cliente) => {
      for (let i = 0; i < ids.length; i++) {
        await cliente.query(`update ${tabla} set orden = $1 where id = $2`, [i, ids[i]]);
      }
    });
    const { rows } = await pool.query(`select ${columnas} from ${tabla} order by orden, id`);
    res.json(rows);
  });

  // PUT /:id: editar
  router.put("/:id", requerirAdmin, async (req, res) => {
    const id = leerId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Id inválido." });

    const { datos, error } = validar(req.body, campos, { crear: false });
    if (error) return res.status(400).json({ error });

    const cols = Object.keys(datos);
    if (cols.length === 0) return res.status(400).json({ error: "No hay nada para actualizar." });

    const asignaciones = cols.map((c, i) => `${c} = $${i + 1}`).join(", ");
    const { rows } = await pool.query(
      `update ${tabla} set ${asignaciones} where id = $${cols.length + 1} returning ${columnas}`,
      [...Object.values(datos), id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "No encontrado." });
    res.json(rows[0]);
  });

  // DELETE /:id
  router.delete("/:id", requerirAdmin, async (req, res) => {
    const id = leerId(req.params.id);
    if (id === null) return res.status(400).json({ error: "Id inválido." });

    const { rowCount } = await pool.query(`delete from ${tabla} where id = $1`, [id]);
    if (rowCount === 0) return res.status(404).json({ error: "No encontrado." });
    res.status(204).end();
  });

  return router;
}
