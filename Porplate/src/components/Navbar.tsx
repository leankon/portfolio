import { useEffect, useState } from "react";
import type { SeccionId } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";
import { BotonIdioma, BotonTema } from "./Controles";
import { ICerrar, IMenu } from "./Iconos";

export default function Navbar({ secciones, nombre }: { secciones: SeccionId[]; nombre: string }) {
  const { t } = useIdioma();
  const [abierto, setAbierto] = useState(false);
  const [conScroll, setConScroll] = useState(false);
  const [activa, setActiva] = useState("");

  // Línea inferior cuando la página ya se desplazó.
  useEffect(() => {
    const alScroll = () => setConScroll(window.scrollY > 8);
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => window.removeEventListener("scroll", alScroll);
  }, []);

  // Resalta el link de la sección que se está viendo.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setActiva(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const id of secciones) {
      const el = document.getElementById(id);
      if (el) observador.observe(el);
    }
    return () => observador.disconnect();
  }, [secciones]);

  const cerrar = () => setAbierto(false);

  return (
    <header className={`nav ${conScroll ? "con-scroll" : ""} ${abierto ? "abierto" : ""}`}>
      <div className="contenedor nav-interior">
        <a href="#inicio" className="nav-marca" onClick={cerrar}>
          {nombre}
        </a>

        <nav className="nav-links" aria-label={t("nav.principal")}>
          {secciones.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={activa === id ? "activo" : ""}
              aria-current={activa === id ? "true" : undefined}
              onClick={cerrar}
            >
              {t(`nav.${id}`)}
            </a>
          ))}
        </nav>

        <div className="nav-herramientas">
          <BotonIdioma />
          <BotonTema />
          <button
            type="button"
            className="icon-btn nav-toggle"
            onClick={() => setAbierto((a) => !a)}
            aria-label={t("nav.menu")}
            aria-expanded={abierto}
          >
            {abierto ? <ICerrar /> : <IMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
