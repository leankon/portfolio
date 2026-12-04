
import { Router } from "express";
import { pool } from "../db.js";
import { requerirUsuario } from "../authUsuario.js";
import { validar } from "../validar.js";
import { perfilCampos } from "../recursos.js";
import { validarImagenPortfolio } from "../validarImagenPortfolio.js";

const router = Router();

router.use(requerirUsuario);

const uuidValido =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const perfilVacio = {
  nombre: "",
  rol_es: "",
  rol_en: "",
  bio_es: "",
  bio_en: "",
  ubicacion: "",
  foto: "",
  disponible: true,
  email: "",
  github: "",
  linkedin: "",
  twitter: "",
  sitio: "",
};

// Consultar el perfil propio.
router.get("/:id/perfil", async (req, res) => {
  const { id } = req.params;

  if (!uuidValido.test(id)) {
    return res.status(400).json({
      error: "Portfolio inválido.",
    });
  }

  const { rows } = await pool.query(
    `SELECT pp.*
     FROM public.portfolios p
     LEFT JOIN public.portfolio_perfil pp
       ON pp.portfolio_id = p.id
     WHERE p.id = $1 AND p.owner_id = $2`,
    [id, req.usuario.id]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  res.set("Cache-Control", "no-store");

  res.json(
    rows[0].portfolio_id
      ? rows[0]
      : { portfolio_id: id, ...perfilVacio }
  );
});

// Guardar el perfil propio.
router.put("/:id/perfil", async (req, res) => {
  const { id } = req.params;

  if (!uuidValido.test(id)) {
    return res.status(400).json({
      error: "Portfolio inválido.",
    });
  }

  const { datos, error } = validar(
    req.body,
    {
      ...perfilCampos,
      foto: {
        tipo: "imagen_portfolio",
        et: "La foto",
      },
    },
    { crear: true }
  );

  if (error) {
    return res.status(400).json({ error });
  }

  // Comprobar que la imagen pertenezca al portfolio.
  const comprobacion = await validarImagenPortfolio(
    datos.foto,
    id,
    req.usuario.id
  );

  if (!comprobacion.ok) {
    return res.status(400).json({
      error: comprobacion.error,
    });
  }

  const perfil = { ...perfilVacio, ...datos };
  const campos = Object.keys(perfil);
  const valores = Object.values(perfil);

  const parametros = campos
    .map((_, i) => `$${i + 3}`)
    .join(", ");

  const actualizar = campos
    .map((campo) => `${campo} = EXCLUDED.${campo}`)
    .join(", ");

  const { rows } = await pool.query(
    `INSERT INTO public.portfolio_perfil
       (portfolio_id, ${campos.join(", ")})
     SELECT p.id, ${parametros}
     FROM public.portfolios p
     WHERE p.id = $1 AND p.owner_id = $2
     ON CONFLICT (portfolio_id)
     DO UPDATE SET ${actualizar}
     RETURNING *`,
    [id, req.usuario.id, ...valores]
  );

  if (!rows.length) {
    return res.status(404).json({
      error: "Portfolio no encontrado.",
    });
  }

  res.set("Cache-Control", "no-store");
  res.json(rows[0]);
});

export default router;
