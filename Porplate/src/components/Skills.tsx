import type { Categoria, Sitio } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";
import { useIconos } from "../hooks/useIconos";
import IconoTech from "./IconoTech";
import Reveal from "./Reveal";
import Seccion from "./Seccion";

const CATEGORIAS: Categoria[] = ["lenguaje", "framework", "herramienta"];

export default function Skills({ sitio }: { sitio: Sitio }) {
  const { t, campo } = useIdioma();
  const iconos = useIconos();
  const { skills, idiomas, config } = sitio;
  const lenguajesGitHub = config.lenguajes_github;
  const hayLateral = lenguajesGitHub.length > 0 || idiomas.length > 0;

  return (
    <Seccion id="skills" eyebrow={t("skills.eyebrow")} titulo={t("skills.titulo")}>
      <div className={`skills-layout ${hayLateral ? "con-lateral" : ""}`}>
        <div className="skills-grupos">
          {CATEGORIAS.map((categoria) => {
            const items = skills.filter((s) => s.categoria === categoria);
            if (items.length === 0) return null;
            return (
              <Reveal key={categoria} className="skills-grupo">
                <h3>{t(`skills.${categoria}`)}</h3>
                <ul className="chips">
                  {items.map((s) => (
                    <li key={s.id} className="chip">
                      <IconoTech slug={s.icono} iconos={iconos} />
                      {s.nombre}
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>

        {hayLateral && (
          <div className="skills-lateral">
            {lenguajesGitHub.length > 0 && (
              <Reveal className="panel" retraso={80}>
                <h3>{t("skills.github")}</h3>
                <ul className="barras">
                  {lenguajesGitHub.map((l) => (
                    <li key={l.nombre} className="barra">
                      <div className="barra-datos">
                        <span>{l.nombre}</span>
                        <span className="tenue">
                          {l.porcentaje}% · {l.repos} {t("skills.repos")}
                        </span>
                      </div>
                      <div className="barra-pista">
                        <span
                          className="barra-relleno"
                          style={{ ["--ancho" as string]: `${Math.max(l.porcentaje, 2)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="nota">{t("skills.githubNota")}</p>
              </Reveal>
            )}

            {idiomas.length > 0 && (
              <Reveal className="panel" retraso={160}>
                <h3>{t("skills.idiomas")}</h3>
                <ul className="idiomas">
                  {idiomas.map((i) => (
                    <li key={i.id}>
                      <span>{campo(i, "nombre")}</span>
                      <span className="tenue">{campo(i, "nivel")}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </Seccion>
  );
}
