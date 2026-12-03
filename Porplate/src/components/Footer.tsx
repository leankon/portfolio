import { useIdioma } from "../ctx/idioma-ctx";
import { IFlechaArriba } from "./Iconos";

export default function Footer({ nombre }: { nombre: string }) {
  const { t } = useIdioma();
  return (
    <footer className="footer">
      <div className="contenedor footer-interior">
        <p>
          © {new Date().getFullYear()} {nombre}
        </p>
        <a href="#inicio" className="footer-arriba">
          <IFlechaArriba size={16} />
          {t("footer.arriba")}
        </a>
      </div>
    </footer>
  );
}
