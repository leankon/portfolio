import crypto from "node:crypto";

const MIN_LARGO = 12;

const hash = (valor) => crypto.createHash("sha256").update(String(valor)).digest();

// ¿La clave que llegó coincide con ADMIN_TOKEN? (comparación en tiempo constante)
export function claveCorrecta(dada) {
  const esperada = process.env.ADMIN_TOKEN ?? "";
  if (esperada.length < MIN_LARGO) return false;
  return crypto.timingSafeEqual(hash(dada), hash(esperada));
}

// Protege las rutas que modifican datos. La clave viaja en el header X-Admin-Token.
// Si ADMIN_TOKEN no está configurada, las escrituras quedan bloqueadas (más seguro que dejarlas abiertas).
export function requerirAdmin(req, res, next) {
  const esperada = process.env.ADMIN_TOKEN ?? "";
  if (esperada.length < MIN_LARGO) {
    return res.status(503).json({
      error: `El panel está bloqueado: falta la variable ADMIN_TOKEN en el servidor (mínimo ${MIN_LARGO} caracteres).`,
    });
  }
  if (!claveCorrecta(req.get("x-admin-token") ?? "")) {
    return res.status(401).json({ error: "Clave incorrecta." });
  }
  next();
}
