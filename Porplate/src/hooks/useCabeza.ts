import { useEffect } from "react";
import type { Perfil } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";

// Actualiza el título de la pestaña y la descripción con los datos del perfil.
export function useCabeza(perfil: Perfil | undefined) {
  const { campo } = useIdioma();
  const nombre = perfil?.nombre ?? "";
  const rol = perfil ? campo(perfil, "rol") : "";
  const bio = perfil ? campo(perfil, "bio") : "";

  useEffect(() => {
    if (!nombre) return;
    document.title = rol ? `${nombre} · ${rol}` : nombre;
    if (bio) {
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", bio.length > 160 ? `${bio.slice(0, 157)}…` : bio);
    }
  }, [nombre, rol, bio]);
}
