import { createContext, useContext } from "react";
import type { ClaveTexto } from "../i18n/textos";

export type Lang = "es" | "en";

export type IdiomaValor = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  // Texto fijo de la interfaz.
  t: (clave: ClaveTexto) => string;
  // Texto cargado desde el admin: campo(proyecto, "title") elige title_es o title_en
  // (si falta la versión en inglés, usa la de español).
  campo: (objeto: object, base: string) => string;
};

export const IdiomaCtx = createContext<IdiomaValor | null>(null);

export function useIdioma(): IdiomaValor {
  const valor = useContext(IdiomaCtx);
  if (!valor) throw new Error("useIdioma tiene que usarse dentro de IdiomaProvider");
  return valor;
}
