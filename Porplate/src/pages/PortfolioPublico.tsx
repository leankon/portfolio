
import { useEffect, useState, type CSSProperties } from "react";
import { useParams } from "react-router-dom";
import {
  obtenerPortfolioPublico,
  urlImagenPublica,
  type PortfolioPublico as DatosPortfolio,
  type SeccionConfig,
} from "../lib/portfolios";

function urlSegura(valor: string) {
  try {
    const url = new URL(valor);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

export default function PortfolioPublico() {
  const { slug } = useParams();

  const [datos, setDatos] = useState<DatosPortfolio | null>(null);
  const [error, setError] = useState("");
  const [idioma, setIdioma] = useState<"es" | "en">("es");

  useEffect(() => {
    if (!slug) return;

    const controller = new AbortController();

    setDatos(null);
    setError("");

    obtenerPortfolioPublico(slug, controller.signal)
      .then((resultado) => {
        if (controller.signal.aborted) return;

        setDatos(resultado);
        setIdioma(resultado.config.idioma);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!datos) return;

    const anterior = document.title;
    document.title = `${datos.perfil.nombre} | Portfolio`;

    return () => {
      document.title = anterior;
    };
  }, [datos]);

  if (error) {
    return (
      <main className="pp-estado">
        <h1>Portfolio no disponible</h1>
        <p>{error}</p>
      </main>
    );
  }

  if (!datos) {
    return (
      <main className="pp-estado">
        Cargando portfolio...
      </main>
    );
  }

  const {
    perfil,
    config,
    proyectos,
    skills,
    idiomas,
    experiencia,
    certificados,
    contacto,
  } = datos;
const slugPublico = datos.slug;
  const t = (es: string, en: string) =>
    idioma === "en" ? en || es : es || en;

  const nombres: Record<SeccionConfig, string> = {
    proyectos: t("Proyectos", "Projects"),
    skills: t("Habilidades", "Skills"),
    idiomas: t("Idiomas", "Languages"),
    experiencia: t("Experiencia y educación", "Experience and education"),
    certificados: t("Certificados", "Certificates"),
    contacto: t("Contacto", "Contact"),
  };

  const enlaces = contacto
    ? [
        { nombre: "GitHub", url: urlSegura(contacto.github) },
        { nombre: "LinkedIn", url: urlSegura(contacto.linkedin) },
        { nombre: "X / Twitter", url: urlSegura(contacto.twitter) },
        {
          nombre: t("Sitio web", "Website"),
          url: urlSegura(contacto.sitio),
        },
      ].filter((item) => item.url)
    : [];

  const estilo = {
    "--pp-acento": config.color_principal,
    fontFamily: `${config.tipografia}, sans-serif`,
  } as CSSProperties;

  function renderizarSeccion(seccion: SeccionConfig) {
    switch (seccion) {
      case "proyectos":
        if (!proyectos.length) return null;

        return (
          <div className="pp-grid">
            {proyectos.map((proyecto, i) => (
              <article className="pp-card" key={i}>
                {urlImagenPublica(proyecto.image, slugPublico) && (
                  <img
                    className="pp-proyecto-imagen"
                    src={urlImagenPublica(proyecto.image, slugPublico)}
                    alt={t(proyecto.title_es, proyecto.title_en)}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                )}

                <div className="pp-card-contenido">
                  {proyecto.destacado && (
                    <span className="pp-acento">
                      {t("Destacado", "Featured")}
                    </span>
                  )}

                  <h3>
                    {t(proyecto.title_es, proyecto.title_en)}
                  </h3>

                  <p>
                    {t(
                      proyecto.description_es,
                      proyecto.description_en
                    )}
                  </p>

                  <div className="pp-etiquetas">
                    {proyecto.tecnologias.map((tec, j) => (
                      <span key={j}>{tec}</span>
                    ))}
                  </div>

                  <div className="pp-enlaces">
                    {urlSegura(proyecto.repo) && (
                      <a
                        href={urlSegura(proyecto.repo)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("Código", "Code")} ↗
                      </a>
                    )}

                    {urlSegura(proyecto.demo) && (
                      <a
                        href={urlSegura(proyecto.demo)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Demo ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        );

      case "skills":
        if (!skills.length) return null;

        return (
          <div className="pp-etiquetas">
            {skills.map((skill, i) => (
              <span key={i}>{skill.nombre}</span>
            ))}
          </div>
        );

      case "idiomas":
        if (!idiomas.length) return null;

        return (
          <div className="pp-grid">
            {idiomas.map((item, i) => (
              <article className="pp-card pp-card-contenido" key={i}>
                <h3>{t(item.nombre_es, item.nombre_en)}</h3>
                <p>{t(item.nivel_es, item.nivel_en)}</p>
              </article>
            ))}
          </div>
        );

      case "experiencia":
        if (!experiencia.length) return null;

        return (
          <div className="pp-timeline">
            {experiencia.map((item, i) => (
              <article key={i} className="pp-experiencia">
                <span className="pp-acento">
                  {item.tipo === "educacion"
                    ? t("Educación", "Education")
                    : t("Trabajo", "Work")}
                </span>

                <h3>{t(item.rol_es, item.rol_en)}</h3>
                <strong>{item.organizacion}</strong>

                <p className="pp-tenue">
                  {item.desde}
                  {item.desde &&
                    ` — ${item.hasta || t("Actualidad", "Present")}`}
                </p>

                <p>
                  {t(item.descripcion_es, item.descripcion_en)}
                </p>
              </article>
            ))}
          </div>
        );

      case "certificados":
        if (!certificados.length) return null;

        return (
          <div className="pp-grid">
            {certificados.map((item, i) => (
              <article className="pp-card" key={i}>
                {urlImagenPublica(item.image, slugPublico) && (
                  <img
                    className="pp-proyecto-imagen"
                    src={urlImagenPublica(item.image, slugPublico)}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                )}

                <div className="pp-card-contenido">
                  <h3>{item.title}</h3>
                  <p>{item.issuer}</p>
                  <p className="pp-tenue">{item.fecha}</p>

                  {urlSegura(item.link) && (
                    <a
                      href={urlSegura(item.link)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("Ver certificado", "View certificate")} ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        );

      case "contacto":
        if (!contacto) return null;
        if (!contacto.email && !enlaces.length) return null;

        return (
          <div className="pp-contacto">
            {contacto.email && (
              <a href={`mailto:${contacto.email}`}>
                {contacto.email}
              </a>
            )}

            <div className="pp-enlaces">
              {enlaces.map((item) => (
                <a
                  key={item.nombre}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.nombre} ↗
                </a>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <main
      className={`pp-publico pp-${config.tema}`}
      style={estilo}
      lang={idioma}
    >
      <div className="pp-contenedor">
        <header className="pp-header">
          <strong>{perfil.nombre}</strong>

          <div className="pp-idioma">
            <button
              type="button"
              aria-pressed={idioma === "es"}
              onClick={() => setIdioma("es")}
            >
              ES
            </button>

            <button
              type="button"
              aria-pressed={idioma === "en"}
              onClick={() => setIdioma("en")}
            >
              EN
            </button>
          </div>
        </header>

        <section className="pp-hero">
          <div className="pp-presentacion">
            {urlImagenPublica(perfil.foto, slugPublico) && (
              <img
                className="pp-avatar"
                src={urlImagenPublica(perfil.foto, slugPublico)}
                alt={perfil.nombre}
                referrerPolicy="no-referrer"
              />
            )}

            <div>
              {perfil.disponible && (
                <span className="pp-disponible">
                  {t(
                    "Disponible para trabajar",
                    "Available for work"
                  )}
                </span>
              )}

              <h1>{perfil.nombre}</h1>

              <h2>{t(perfil.rol_es, perfil.rol_en)}</h2>

              {perfil.ubicacion && (
                <p className="pp-tenue">{perfil.ubicacion}</p>
              )}
            </div>
          </div>

          <p className="pp-bio">
            {t(perfil.bio_es, perfil.bio_en)}
          </p>

          {config.secciones_visibles.includes("contacto") &&
            contacto?.email && (
              <a
                className="pp-boton"
                href={`mailto:${contacto.email}`}
              >
                {t("Contactame", "Contact me")}
              </a>
            )}
        </section>

        {config.orden_secciones
          .filter((seccion) =>
            config.secciones_visibles.includes(seccion)
          )
          .map((seccion) => {
            const contenido = renderizarSeccion(seccion);

            if (!contenido) return null;

            return (
              <section className="pp-seccion" key={seccion}>
                <h2>{nombres[seccion]}</h2>
                {contenido}
              </section>
            );
          })}

        <footer className="pp-footer">
          {t("Creado con", "Created with")}{" "}
          <strong>Porplate.</strong>
        </footer>
      </div>
    </main>
  );
}

