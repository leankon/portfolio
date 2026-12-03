import { createContext, useContext } from "react";
import type { Sitio } from "../data/tipos";

export type SitioValor = {
  sitio: Sitio | null;
  cargando: boolean;
  // Código del error (por ejemplo "network" o "no_api"), o null si todo salió bien.
  error: string | null;
  recargar: () => Promise<void>;
};

export const SitioCtx = createContext<SitioValor | null>(null);

export function useSitio(): SitioValor {
  const valor = useContext(SitioCtx);
  if (!valor) throw new Error("useSitio tiene que usarse dentro de SitioProvider");
  return valor;
}
