import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Perfil, SeccionId } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";
import { urlSegura } from "../lib/api";
import Avatar from "./Avatar";
import { IGitHub, IGlobo, ILinkedIn, IMail, IUbicacion, IX } from "./Iconos";

export default function Hero({ perfil, secciones }: { perfil: Perfil; secciones: SeccionId[] }) {
  const { t, campo } = useIdioma();
  const rol = campo(perfil, "rol");
  const bio = campo(perfil, "bio");

  const redes: { id: string; nombre: string; url: string | null; icono: ReactNode }[] = [
    { id: "github", nombre: "GitHub", url: urlSegura(perfil.github), icono: <IGitHub /> },
    { id: "linkedin", nombre: "LinkedIn", url: urlSegura(perfil.linkedin), icono: <ILinkedIn /> },
    { id: "twitter", nombre: "X", url: urlSegura(perfil.twitter), icono: <IX /> },
    { id: "sitio", nombre: "Web", url: urlSegura(perfil.sitio), icono: <IGlobo /> },
    {
      id: "email",
      nombre: "Email",
      url: perfil.email ? `mailto:${perfil.email}` : null,
      icono: <IMail />,
    },
  ];
  const redesVisibles = redes.filter((r) => r.url);

  return (
    <section id="inicio" className="hero">
      <div className="hero-fondo" aria-hidden="true">
        <span className="mancha m1" />
        <span className="mancha m2" />
      </div>

      <div className="contenedor hero-grilla">
        <div className="hero-texto">
          {perfil.disponible && (
            <p className="insignia">
              <span className="punto" aria-hidden="true" />
              {t("hero.disponible")}
            </p>
          )}
          <p className="hero-hola">{t("hero.hola")}</p>
          <h1 className="hero-nombre">{perfil.nombre}</h1>
          {rol && <p className="hero-rol">{rol}</p>}
          {bio && <p className="hero-bio">{bio}</p>}
          {perfil.ubicacion && (
            <p className="hero-ubicacion">
              <IUbicacion size={16} />
              {perfil.ubicacion}
            </p>
          )}

          <div className="hero-acciones">
            {secciones.includes("proyectos") && (
              <a className="btn btn-primario" href="#proyectos">
                {t("hero.verProyectos")}
              </a>
            )}
            {secciones.includes("contacto") && (
              <a className="btn btn-suave" href="#contacto">
                {t("hero.contactame")}
              </a>
            )}
            <Link className="btn btn-suave" to="/cv">
              {t("hero.cv")}
            </Link>
          </div>

          {redesVisibles.length > 0 && (
            <ul className="redes" aria-label={t("hero.redes")}>
              {redesVisibles.map((r) => (
                <li key={r.id}>
                  <a
                    href={r.url ?? undefined}
                    target={r.id === "email" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={r.nombre}
                    title={r.nombre}
                  >
                    {r.icono}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hero-foto">
          <Avatar key={`${perfil.foto}|${perfil.github}`} perfil={perfil} />
        </div>
      </div>
    </section>
  );
}
