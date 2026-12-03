import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { IdiomaCtx, type Lang } from "./idioma-ctx";
import { TEXTOS, type ClaveTexto } from "../i18n/textos";

const CLAVE = "porplate-idioma";

function idiomaInicial(): Lang {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === "es" || guardado === "en") return guardado;
  } catch {
    /* sin almacenamiento */
  }
  // Si el navegador está en inglés, se muestra en inglés; en cualquier otro caso, en español.
  return navigator.language?.toLowerCase().startsWith("en") ? "en" : "es";
}

export default function IdiomaProvider({ children }: { children: ReactNode }) {
  const [lang, setLangEstado] = useState<Lang>(idiomaInicial);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((nuevo: Lang) => {
    setLangEstado(nuevo);
    try {
      localStorage.setItem(CLAVE, nuevo);
    } catch {
      /* sin almacenamiento */
    }
  }, []);

  const valor = useMemo(
    () => ({
      lang,
      setLang,
      t: (clave: ClaveTexto) => TEXTOS[lang][clave],
      campo: (objeto: object, base: string) => {
        const datos = objeto as Record<string, unknown>;
        const es = datos[`${base}_es`];
        const en = datos[`${base}_en`];
        if (lang === "en" && typeof en === "string" && en.trim() !== "") return en;
        return typeof es === "string" ? es : "";
      },
    }),
    [lang, setLang]
  );

  return <IdiomaCtx.Provider value={valor}>{children}</IdiomaCtx.Provider>;
}
