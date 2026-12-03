// Los íconos de tecnologías pesan bastante, así que se cargan aparte, recién cuando hacen falta.

export type MapaIconos = Record<string, { t: string; p: string }>;

let promesa: Promise<MapaIconos> | null = null;

export function cargarIconos(): Promise<MapaIconos> {
  promesa ??= import("../data/iconos").then((m) => m.ICONOS);
  return promesa;
}

const limpiar = (texto: string) => texto.toLowerCase().replace(/[^a-z0-9]/g, "");

// Intenta encontrar el ícono de una tecnología por su nombre ("Node.js" -> "nodedotjs").
export function sugerirIcono(nombre: string, iconos: MapaIconos): string {
  const buscado = limpiar(nombre);
  if (!buscado) return "";
  if (iconos[buscado]) return buscado;
  for (const [slug, { t }] of Object.entries(iconos)) {
    if (limpiar(t) === buscado) return slug;
  }
  return "";
}
