import type { MapaIconos } from "../lib/iconos";

// Ícono de una tecnología. Si no se conoce ese ícono, no muestra nada (queda solo el texto).
export default function IconoTech({
  slug,
  iconos,
  size = 16,
}: {
  slug: string;
  iconos: MapaIconos | null;
  size?: number;
}) {
  const icono = slug && iconos ? iconos[slug] : undefined;
  if (!icono) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={icono.p} />
    </svg>
  );
}
