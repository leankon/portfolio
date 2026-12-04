import { createRemoteJWKSet, jwtVerify } from "jose";

// La configuración se lee la primera vez que alguien inicia sesión, no al arrancar:
// así, si falta una variable, solo fallan las rutas con usuarios y no toda la API.
let configuracion = null;

function leerConfiguracion() {
  if (configuracion) return configuracion;

  const issuer = process.env.NEON_AUTH_ISSUER;
  const audience = process.env.NEON_AUTH_AUDIENCE;
  const jwksUrl = process.env.NEON_AUTH_JWKS_URL;

  if (!issuer || !audience || !jwksUrl) return null;

  configuracion = { issuer, audience, JWKS: createRemoteJWKSet(new URL(jwksUrl)) };
  return configuracion;
}

export async function requerirUsuario(req, res, next) {
  const config = leerConfiguracion();

  if (!config) {
    console.error("Falta configurar Neon Auth (NEON_AUTH_ISSUER, NEON_AUTH_AUDIENCE, NEON_AUTH_JWKS_URL).");
    return res.status(503).json({
      error: "El inicio de sesión no está configurado en el servidor.",
    });
  }

  const { issuer, audience, JWKS } = config;
  const authorization = req.get("Authorization") || "";

  const match = authorization.match(/^Bearer (\S+)$/i);

  if (!match) {
    return res.status(401).json({
      error: "Tenés que iniciar sesión.",
    });
  }

  try {
    const token = match[1];

    const { payload } = await jwtVerify(token, JWKS, {
      issuer,
      audience,
      requiredClaims: ["sub", "exp"],
    });

    const id = payload.sub;

    const uuidValido =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (typeof id !== "string" || !uuidValido.test(id)) {
      return res.status(401).json({
        error: "Usuario inválido.",
      });
    }

    req.usuario = { id };

    next();
  } catch {
    return res.status(401).json({
      error: "Sesión inválida o vencida.",
    });
  }
}
