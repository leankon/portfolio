import { createContext, useContext } from "react";

export type Tema = "claro" | "oscuro";

export type TemaValor = {
  tema: Tema;
  alternar: () => void;
};

export const TemaCtx = createContext<TemaValor | null>(null);

export function useTema(): TemaValor {
  const valor = useContext(TemaCtx);
  if (!valor) throw new Error("useTema tiene que usarse dentro de TemaProvider");
  return valor;
}
