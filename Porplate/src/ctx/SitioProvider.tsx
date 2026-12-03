import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { SitioCtx } from "./sitio-ctx";
import type { Sitio } from "../data/tipos";
import { ApiError, pedir } from "../lib/api";
import { textoSobre } from "../lib/utiles";

// Descarga todos los datos del sitio (un solo pedido) y aplica el color de acento.
export default function SitioProvider({ children }: { children: ReactNode }) {
  const [sitio, setSitio] = useState<Sitio | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      const datos = await pedir<Sitio>("/api/sitio");
      setSitio(datos);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "error");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const acento = sitio?.config.acento;
  useEffect(() => {
    if (!acento) return;
    const raiz = document.documentElement.style;
    raiz.setProperty("--acento", acento);
    raiz.setProperty("--sobre-acento", textoSobre(acento));
  }, [acento]);

  const valor = useMemo(() => ({ sitio, cargando, error, recargar }), [sitio, cargando, error, recargar]);
  return <SitioCtx.Provider value={valor}>{children}</SitioCtx.Provider>;
}
