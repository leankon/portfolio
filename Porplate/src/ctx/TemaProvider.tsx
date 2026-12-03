import { useCallback, useMemo, useState, type ReactNode } from "react";
import { TemaCtx, type Tema } from "./tema-ctx";

const CLAVE = "porplate-tema";

// El script de index.html ya eligió el tema antes de que cargue React (así no hay un parpadeo).
// Acá solo lo leemos.
function temaInicial(): Tema {
  return document.documentElement.dataset.tema === "oscuro" ? "oscuro" : "claro";
}

export default function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial);

  const alternar = useCallback(() => {
    setTema((actual) => {
      const nuevo: Tema = actual === "oscuro" ? "claro" : "oscuro";
      document.documentElement.dataset.tema = nuevo;
      try {
        localStorage.setItem(CLAVE, nuevo);
      } catch {
        /* sin almacenamiento */
      }
      return nuevo;
    });
  }, []);

  const valor = useMemo(() => ({ tema, alternar }), [tema, alternar]);
  return <TemaCtx.Provider value={valor}>{children}</TemaCtx.Provider>;
}
