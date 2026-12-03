import { useIdioma } from "../ctx/idioma-ctx";
import { useTema } from "../ctx/tema-ctx";
import { ILuna, ISol } from "./Iconos";

export function BotonTema() {
  const { tema, alternar } = useTema();
  const { t } = useIdioma();
  const aOscuro = tema === "claro";
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={alternar}
      aria-label={aOscuro ? t("tema.aOscuro") : t("tema.aClaro")}
      title={aOscuro ? t("tema.aOscuro") : t("tema.aClaro")}
    >
      {aOscuro ? <ILuna /> : <ISol />}
    </button>
  );
}

export function BotonIdioma() {
  const { lang, setLang, t } = useIdioma();
  return (
    <div className="lang-switch" role="group" aria-label={t("idioma.cambiar")}>
      <button
        type="button"
        className={lang === "es" ? "activo" : ""}
        onClick={() => setLang("es")}
        aria-pressed={lang === "es"}
      >
        ES
      </button>
      <button
        type="button"
        className={lang === "en" ? "activo" : ""}
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
      >
        EN
      </button>
    </div>
  );
}
