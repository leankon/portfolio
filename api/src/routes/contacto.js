import crypto from "node:crypto";
import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

const MAX_POR_HORA = 3;

function hashDeIp(req) {
  const ip =
    req.get("x-forwarded-for")?.split(",")[0].trim() || req.socket.remoteAddress || "desconocida";
  // Se guarda un hash, no la IP en sí.
  return crypto
    .createHash("sha256")
    .update(`${ip}|${process.env.ADMIN_TOKEN ?? ""}`)
    .digest("hex");
}

const sinSaltos = (texto) => texto.replace(/[\r\n]+/g, " ");

// POST /api/contacto  -> manda el mensaje al mail de la persona, usando Resend.
router.post("/", async (req, res) => {
  const { nombre, email, mensaje, website } = req.body ?? {};

  // Campo trampa: está escondido para las personas, pero los bots lo completan.
  if (typeof website === "string" && website.trim() !== "") {
    return res.json({ ok: true });
  }

  if (typeof nombre !== "string" || nombre.trim() === "" || nombre.trim().length > 100) {
    return res.status(400).json({ error: "invalid_name" });
  }
  if (
    typeof email !== "string" ||
    email.trim().length > 200 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ error: "invalid_email" });
  }
  if (typeof mensaje !== "string" || mensaje.trim().length < 10 || mensaje.trim().length > 3000) {
    return res.status(400).json({ error: "invalid_message" });
  }

  const clave = process.env.RESEND_API_KEY;
  const destino = process.env.CONTACT_TO;
  if (!clave || !destino) {
    return res.status(503).json({ error: "not_configured" });
  }

  // Límite por persona: 3 mensajes por hora.
  const ipHash = hashDeIp(req);
  await pool.query("delete from contacto_log where created_at < now() - interval '1 day'");
  const { rows } = await pool.query(
    "select count(*)::int as total from contacto_log where ip_hash = $1 and created_at > now() - interval '1 hour'",
    [ipHash]
  );
  if (rows[0].total >= MAX_POR_HORA) {
    return res.status(429).json({ error: "rate_limited" });
  }
  await pool.query("insert into contacto_log (ip_hash) values ($1)", [ipHash]);

  const remitente = process.env.CONTACT_FROM || "onboarding@resend.dev";
  const nombreLimpio = sinSaltos(nombre.trim());

  let respuesta;
  try {
    respuesta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `Portfolio <${remitente}>`,
        to: [destino],
        reply_to: email.trim(),
        subject: `Nuevo mensaje de ${nombreLimpio} desde tu portfolio`,
        text: `Nombre: ${nombreLimpio}\nEmail: ${email.trim()}\n\n${mensaje.trim()}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    console.error("Resend no respondió:", error);
    return res.status(502).json({ error: "send_failed" });
  }

  if (!respuesta.ok) {
    console.error("Resend rechazó el envío:", respuesta.status, await respuesta.text());
    return res.status(502).json({ error: "send_failed" });
  }

  res.json({ ok: true });
});

export default router;
