import { createContext, useContext } from "react";

export type AdminValor = {
  cerrarSesion: () => void;
  // Muestra un aviso breve arriba a la derecha.
  avisar: (texto: string, tipo?: "ok" | "error") => void;
  // Convierte un error en un texto para mostrar. Si la clave ya no sirve, cierra la sesión.
  mensajeDeError: (error: unknown) => string;
};

export const AdminCtx = createContext<AdminValor | null>(null);

export function useAdmin(): AdminValor {
  const valor = useContext(AdminCtx);
  if (!valor) throw new Error("useAdmin tiene que usarse dentro del panel");
  return valor;
}
