import { Link } from "react-router-dom";
import { useIdioma } from "../ctx/idioma-ctx";
import { useSitio } from "../ctx/sitio-ctx";
import { useCabeza } from "../hooks/useCabeza";
import { rangoFechas, mesLegible } from "../lib/utiles";
import { urlSegura } from "../lib/api";
import { BotonIdioma } from "../components/Controles";
import { ErrorCarga, Esqueleto } from "../components/Estados";
import { IDescarga } from "../components/Iconos";

// Un link se muestra sin "https://" para que ocupe menos en el papel.
const visible = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// CV armado con los mismos datos del portfolio. Se imprime o se guarda como PDF desde el navegador.
export default function Cv() {
  const { sitio, cargando, error, recargar } = useSitio();
  const { t, campo, lang } = useIdioma();
  useCabeza(sitio?.perfil);

  if (!sitio) {
    return cargando ? (
      <Esqueleto />
    ) : (
      <ErrorCarga codigo={error ?? "error"} onReintentar={() => void recargar()} />
    );
  }

  const { perfil, skills, idiomas, proyectos, experiencia, certificados } = sitio;
  const rol = campo(perfil, "rol");
  const bio = campo(perfil, "bio");
  const destacados = proyectos.filter((p) => p.destacado).slice(0, 4);
  const proyectosCv = destacados.length > 0 ? destacados : proyectos.slice(0, 3);

  const contacto = [
    perfil.email,
    perfil.ubicacion,
    urlSegura(perfil.github) ? visible(perfil.github) : "",
    urlSegura(perfil.linkedin) ? visible(perfil.linkedin) : "",
    urlSegura(perfil.sitio) ? visible(perfil.sitio) : "",
  ].filter(Boolean);

  const lenguajes = skills.filter((s) => s.categoria === "lenguaje");
  const frameworks = skills.filter((s) => s.categoria === "framework");
  const herramientas = skills.filter((s) => s.categoria === "herramienta");

  return (
    <div className="cv-pagina">
      <div className="contenedor cv-barra no-imprimir">
        <Link to="/" className="btn btn-suave">
          ← {t("cv.volver")}
        </Link>
        <div className="cv-barra-acciones">
          <BotonIdioma />
          <button type="button" className="btn btn-primario" onClick={() => window.print()}>
            <IDescarga size={18} />
            {t("cv.imprimir")}
          </button>
        </div>
      </div>

      <article className="cv-hoja">
        <header className="cv-cab">
          <h1>{perfil.nombre}</h1>
          {rol && <p className="cv-rol">{rol}</p>}
          {contacto.length > 0 && (
            <ul className="cv-contacto" aria-label={t("cv.contacto")}>
              {contacto.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          )}
        </header>

        {bio && (
          <section className="cv-seccion">
            <h2>{t("cv.resumen")}</h2>
            <p>{bio}</p>
          </section>
        )}

        {experiencia.length > 0 && (
          <section className="cv-seccion">
            <h2>{t("exp.titulo")}</h2>
            {experiencia.map((e) => {
              const descripcion = campo(e, "descripcion");
              return (
                <div key={e.id} className="cv-item">
                  <div className="cv-item-cab">
                    <strong>{campo(e, "rol")}</strong>
                    <span className="cv-fecha">{rangoFechas(e.desde, e.hasta, lang, t("exp.presente"))}</span>
                  </div>
                  <p className="cv-org">{e.organizacion}</p>
                  {descripcion && <p>{descripcion}</p>}
                </div>
              );
            })}
          </section>
        )}

        {skills.length > 0 && (
          <section className="cv-seccion">
            <h2>{t("cv.skills")}</h2>
            {lenguajes.length > 0 && (
              <p>
                <strong>{t("skills.lenguaje")}:</strong> {lenguajes.map((s) => s.nombre).join(", ")}
              </p>
            )}
            {frameworks.length > 0 && (
              <p>
                <strong>{t("skills.framework")}:</strong> {frameworks.map((s) => s.nombre).join(", ")}
              </p>
            )}
            {herramientas.length > 0 && (
              <p>
                <strong>{t("skills.herramienta")}:</strong> {herramientas.map((s) => s.nombre).join(", ")}
              </p>
            )}
          </section>
        )}

        {proyectosCv.length > 0 && (
          <section className="cv-seccion">
            <h2>{t("cv.proyectos")}</h2>
            {proyectosCv.map((p) => {
              const enlace = urlSegura(p.repo) ?? urlSegura(p.demo);
              return (
                <div key={p.id} className="cv-item">
                  <div className="cv-item-cab">
                    <strong>{campo(p, "title")}</strong>
                    {p.tecnologias.length > 0 && <span className="cv-fecha">{p.tecnologias.join(" · ")}</span>}
                  </div>
                  <p>{campo(p, "description")}</p>
                  {enlace && <p className="cv-org">{visible(enlace)}</p>}
                </div>
              );
            })}
          </section>
        )}

        {(certificados.length > 0 || idiomas.length > 0) && (
          <section className="cv-seccion">
            <h2>{t("cv.formacion")}</h2>
            {certificados.map((c) => (
              <p key={c.id}>
                <strong>{c.title}</strong> — {c.issuer}
                {c.fecha && ` (${mesLegible(c.fecha, lang)})`}
              </p>
            ))}
            {idiomas.length > 0 && (
              <p>
                <strong>{t("skills.idiomas")}:</strong>{" "}
                {idiomas.map((i) => `${campo(i, "nombre")}${campo(i, "nivel") ? ` (${campo(i, "nivel")})` : ""}`).join(", ")}
              </p>
            )}
          </section>
        )}
      </article>
    </div>
  );
}
