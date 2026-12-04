
import { pool } from "./db.js";
import { leerImagenPortfolio } from "./validar.js";

export async function validarImagenPortfolio(
  valor,
  portfolioId,
  usuarioId
) {
  if (valor === undefined || valor === "") {
    return { ok: true };
  }

  const referencia = leerImagenPortfolio(valor);

  // Los enlaces externos ya fueron validados.
  if (!referencia) {
    return { ok: true };
  }

  // La imagen debe pertenecer al mismo portfolio.
  if (referencia.portfolioId !== portfolioId) {
    return {
      ok: false,
      error: "La imagen no pertenece a este portfolio.",
    };
  }

  const { rows } = await pool.query(
    `SELECT i.id
     FROM public.portfolio_imagenes i
     JOIN public.portfolios p
       ON p.id = i.portfolio_id
     WHERE i.id = $1
       AND i.portfolio_id = $2
       AND p.owner_id = $3`,
    [
      referencia.imagenId,
      portfolioId,
      usuarioId,
    ]
  );

  if (!rows.length) {
    return {
      ok: false,
      error: "La imagen no está disponible.",
    };
  }

  return { ok: true };
}
