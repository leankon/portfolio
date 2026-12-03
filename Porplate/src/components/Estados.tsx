import { useIdioma } from "../ctx/idioma-ctx";
import type { ClaveTexto } from "../i18n/textos";

// Pantalla que se ve mientras llegan los datos.
export function Esqueleto() {
  const { t } = useIdioma();
  return (
    <div className="esqueleto" role="status" aria-label={t("cargando")}>
      <div className="contenedor esqueleto-hero">
        <div className="esqueleto-texto">
          <div className="esqueleto-bloque" style={{ width: "40%", height: 16 }} />
          <div className="esqueleto-bloque" style={{ width: "75%", height: 56 }} />
          <div className="esqueleto-bloque" style={{ width: "50%", height: 24 }} />
          <div className="esqueleto-bloque" style={{ width: "90%", height: 70 }} />
        </div>
        <div className="esqueleto-bloque esqueleto-circulo" />
      </div>
      <div className="contenedor grilla esqueleto-tarjetas">
        {[0, 1, 2].map((i) => (
          <div key={i} className="esqueleto-bloque" style={{ height: 260 }} />
        ))}
      </div>
    </div>
  );
}

// Pantalla de error con botón para reintentar.
export function ErrorCarga({ codigo, onReintentar }: { codigo: string; onReintentar: () => void }) {
  const { t } = useIdioma();
  const clave: ClaveTexto =
    codigo === "network" ? "error.network" : codigo === "no_api" ? "error.no_api" : "error.otro";
  return (
    <div className="estado-pantalla" role="alert">
      <h1>{t("error.titulo")}</h1>
      <p className="tenue">{t(clave)}</p>
      <div>
        <button type="button" className="btn btn-primario" onClick={onReintentar}>
          {t("error.reintentar")}
        </button>
      </div>
    </div>
  );
}
