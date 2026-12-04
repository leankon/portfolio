import "dotenv/config";
import cors from "cors";
import express from "express";
import configPortfolioRouter from "./routes/configPortfolio.js";
import { recursos } from "./recursos.js";
import { crearCrud } from "./crud.js";
import sitioRouter from "./routes/sitio.js";
import imagenesRouter from "./routes/imagenes.js";
import contactoRouter from "./routes/contacto.js";
import adminRouter from "./routes/admin.js";
import portfoliosRouter from "./routes/portfolios.js";
import perfilPortfolioRouter from "./routes/perfilPortfolio.js";
import proyectosPortfolioRouter from "./routes/proyectosPortfolio.js";
import { routersSecciones } from "./routes/recursosPortfolio.js";
import portfolioPublicoRouter from "./routes/portfolioPublico.js";
import imagenesPortfolioRouter from "./routes/imagenesPortfolio.js";

const app = express();
const port = Number(process.env.PORT) || 3001;

// CORS_ORIGIN puede tener varias direcciones separadas por coma. Sin barra al final.
const origenes = (process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");
app.use(cors({
  origin: origenes,
  allowedHeaders: [
    "Content-Type",
    "X-Admin-Token",
    "Authorization",
  ],
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});
app.use("/api/portfolios", imagenesPortfolioRouter);
app.use("/api/publico", portfolioPublicoRouter);
app.use("/api", sitioRouter); // /api/sitio, /api/perfil, /api/config
app.use("/api/imagenes", imagenesRouter);
app.use("/api/contacto", contactoRouter);
app.use("/api/admin", adminRouter);
app.use("/api/portfolios", portfoliosRouter); 
app.use("/api/portfolios", perfilPortfolioRouter);
app.use("/api/portfolios", proyectosPortfolioRouter);
app.use("/api/portfolios", configPortfolioRouter);
for (const router of routersSecciones) app.use("/api/portfolios", router);
for (const [nombre, recurso] of Object.entries(recursos)) {
  app.use(`/api/${nombre}`, crearCrud(recurso));
}

app.use((_req, res) => {
  res.status(404).json({ error: "Ruta no encontrada." });
});

// Errores: los del pedido (JSON roto, cuerpo muy grande) devuelven 4xx; el resto es un 500.
app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) {
    const mensaje = err.type === "entity.too.large" ? "El archivo es demasiado grande." : "Pedido inválido.";
    return res.status(err.status).json({ error: mensaje });
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor." });
});

// En Vercel no hay que escuchar un puerto: la plataforma usa la app exportada.
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`API escuchando en http://localhost:${port}`);
  });
}

export default app;
