import type { Sitio, SeccionId } from "../data/tipos";

// ---------- Imágenes ----------

// Achica una imagen en el navegador antes de subirla, así pesa poco y entra en la base de datos.
// Devuelve un WebP (o JPG si el navegador no sabe crear WebP).
export async function achicarImagen(archivo: File, maxLado: number): Promise<Blob> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, maxLado / Math.max(bitmap.width, bitmap.height));
  const ancho = Math.max(1, Math.round(bitmap.width * escala));
  const alto = Math.max(1, Math.round(bitmap.height * escala));

  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d");
  if (!ctx) throw new Error("Tu navegador no puede procesar imágenes.");
  ctx.drawImage(bitmap, 0, 0, ancho, alto);
  bitmap.close();

  const aBlob = (tipo: string) =>
    new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, tipo, 0.85));

  const webp = await aBlob("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  const jpg = await aBlob("image/jpeg");
  if (!jpg) throw new Error("No se pudo procesar la imagen.");
  return jpg;
}

// ---------- Color ----------

// Elige texto blanco o negro según qué se lea mejor sobre el color de acento.
export function textoSobre(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  if (Number.isNaN(n)) return "#ffffff";
  const canal = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luz = 0.2126 * canal((n >> 16) & 255) + 0.7152 * canal((n >> 8) & 255) + 0.0722 * canal(n & 255);
  return luz > 0.4 ? "#111111" : "#ffffff";
}

// ---------- Fechas ----------

// "2024-03" -> "mar 2024" (o "Mar 2024" en inglés)
export function mesLegible(valor: string, lang: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(valor);
  if (!m) return "";
  const fecha = new Date(Number(m[1]), Number(m[2]) - 1, 1);
  return new Intl.DateTimeFormat(lang, { month: "short", year: "numeric" }).format(fecha);
}

// "mar 2024 — Presente" (o solo una de las dos puntas si falta la otra)
export function rangoFechas(desde: string, hasta: string, lang: string, presente: string): string {
  const inicio = mesLegible(desde, lang);
  const fin = hasta ? mesLegible(hasta, lang) : desde ? presente : "";
  return [inicio, fin].filter(Boolean).join(" — ");
}

// ---------- Secciones ----------

// Qué secciones se muestran: las que están activadas y, salvo contacto, tienen algo para mostrar.
export function seccionesVisibles(sitio: Sitio): SeccionId[] {
  const { config } = sitio;
  const hay: Record<SeccionId, boolean> = {
    skills:
      sitio.skills.length > 0 || sitio.idiomas.length > 0 || config.lenguajes_github.length > 0,
    proyectos: sitio.proyectos.length > 0,
    experiencia: sitio.experiencia.length > 0,
    certificados: sitio.certificados.length > 0,
    contacto: true,
  };
  return (Object.keys(hay) as SeccionId[]).filter((id) => config.secciones[id] && hay[id]);
}

export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  return (partes[0]?.[0] ?? "?") + (partes.length > 1 ? (partes.at(-1)?.[0] ?? "") : "");
}
