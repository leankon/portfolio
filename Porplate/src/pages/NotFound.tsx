import { Link } from "react-router-dom";
import { useIdioma } from "../ctx/idioma-ctx";

export default function NotFound() {
  const { t } = useIdioma();
  return (
    <div className="estado-pantalla">
      <p className="eyebrow">404</p>
      <h1>{t("nf.titulo")}</h1>
      <p className="tenue">{t("nf.texto")}</p>
      <div>
        <Link to="/" className="btn btn-primario">
          {t("nf.volver")}
        </Link>
      </div>
    </div>
  );
}
