
import { createRemoteJWKSet, jwtVerify } from "jose";

const issuer = process.env.NEON_AUTH_ISSUER;
const audience = process.env.NEON_AUTH_AUDIENCE;
const jwksUrl = process.env.NEON_AUTH_JWKS_URL;

if (!issuer || !audience || !jwksUrl) {
  throw new Error("Falta configurar Neon Auth.");
}

const JWKS = createRemoteJWKSet(new URL(jwksUrl));

export async function requerirUsuario(req, res, next) {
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
