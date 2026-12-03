import { useState } from "react";
import type { Perfil } from "../data/tipos";
import { imgUrl } from "../lib/api";
import { usuarioDeGithub } from "../lib/github";
import { iniciales } from "../lib/utiles";

// Foto de perfil. Orden de preferencia: la que subiste -> tu avatar de GitHub -> tus iniciales.
// (Usar el avatar de GitHub no requiere ninguna cuenta ni clave.)
export default function Avatar({ perfil }: { perfil: Perfil }) {
  const usuario = usuarioDeGithub(perfil.github);
  const fuentes = [
    perfil.foto ? imgUrl(perfil.foto) : "",
    usuario ? `https://github.com/${usuario}.png?size=480` : "",
  ].filter(Boolean);

  const [fallos, setFallos] = useState(0);
  const src = fuentes[fallos];

  if (!src) {
    return (
      <div className="avatar avatar-iniciales" role="img" aria-label={perfil.nombre}>
        {iniciales(perfil.nombre)}
      </div>
    );
  }
  return (
    <img
      className="avatar"
      src={src}
      alt={perfil.nombre}
      width={480}
      height={480}
      onError={() => setFallos((f) => f + 1)}
    />
  );
}
