import { useMemo, useState } from "react";
import type { Proyecto } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";
import { imgUrl, urlSegura } from "../lib/api";
import { ICodigo, IBuscar, IEstrella, IExterno } from "./Iconos";
import Reveal from "./Reveal";
import Seccion from "./Seccion";

function TarjetaProyecto({ proyecto, indice }: { proyecto: Proyecto; indice: number }) {
  const { t, campo } = useIdioma();
  const [imagenRota, setImagenRota] = useState(false);
  const titulo = campo(proyecto, "title");
  const repo = urlSegura(proyecto.repo);
  const demo = urlSegura(proyecto.demo);
  const imagen = proyecto.image && !imagenRota ? imgUrl(proyecto.image) : "";

  return (
    <Reveal como="article" className="tarjeta-envoltorio" retraso={Math.min(indice, 5) * 70}>
     <div className="tarjeta">
      <div className="tarjeta-media">
        {imagen ? (
          <img src={imagen} alt="" loading="lazy" onError={() => setImagenRota(true)} />
        ) : (
          <div className="tarjeta-vacia" aria-hidden="true">
            {titulo.charAt(0).toUpperCase()}
          </div>
        )}
        {proyecto.destacado && (
          <span className="etiqueta-destacado">
            <IEstrella size={13} />
            {t("proy.destacado")}
          </span>
        )}
      </div>

      <div className="tarjeta-cuerpo">
        <h3>{titulo}</h3>
        <p className="tarjeta-desc">{campo(proyecto, "description")}</p>

        {proyecto.tecnologias.length > 0 && (
          <ul className="chips chips-chicos">
            {proyecto.tecnologias.map((tec) => (
              <li key={tec} className="chip">
                {tec}
              </li>
            ))}
          </ul>
        )}

        {(repo || demo) && (
          <div className="tarjeta-links">
            {repo && (
              <a href={repo} target="_blank" rel="noopener noreferrer" aria-label={`${t("proy.codigo")}: ${titulo}`}>
                <ICodigo size={16} />
                {t("proy.codigo")}
              </a>
            )}
            {demo && (
              <a href={demo} target="_blank" rel="noopener noreferrer" aria-label={`${t("proy.demo")}: ${titulo}`}>
                <IExterno size={16} />
                {t("proy.demo")}
              </a>
            )}
          </div>
        )}
      </div>
     </div>
    </Reveal>
  );
}

export default function Proyectos({ proyectos }: { proyectos: Proyecto[] }) {
  const { t, campo } = useIdioma();
  const [busqueda, setBusqueda] = useState("");
  const [tecnologia, setTecnologia] = useState("");

  // Las tecnologías más usadas, para armar los botones de filtro.
  const tecnologias = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const p of proyectos) for (const tec of p.tecnologias) cuenta.set(tec, (cuenta.get(tec) ?? 0) + 1);
    return [...cuenta.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([nombre]) => nombre);
  }, [proyectos]);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    const filtrados = proyectos.filter((p) => {
      if (tecnologia && !p.tecnologias.includes(tecnologia)) return false;
      if (!texto) return true;
      const pajar = [campo(p, "title"), campo(p, "description"), ...p.tecnologias].join(" ").toLowerCase();
      return pajar.includes(texto);
    });
    // Los destacados primero; entre iguales se respeta el orden elegido en el admin.
    return [...filtrados].sort((a, b) => Number(b.destacado) - Number(a.destacado));
  }, [proyectos, busqueda, tecnologia, campo]);

  const hayFiltros = proyectos.length >= 3;

  return (
    <Seccion id="proyectos" eyebrow={t("proy.eyebrow")} titulo={t("proy.titulo")}>
      {hayFiltros && (
        <Reveal className="filtros">
          <label className="buscador">
            <IBuscar size={18} />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={t("proy.buscar")}
              aria-label={t("proy.buscar")}
            />
          </label>
          {tecnologias.length > 0 && (
            <div className="filtro-chips" role="group" aria-label={t("proy.filtrar")}>
              <button
                type="button"
                className={`chip chip-boton ${tecnologia === "" ? "activo" : ""}`}
                aria-pressed={tecnologia === ""}
                onClick={() => setTecnologia("")}
              >
                {t("proy.todos")}
              </button>
              {tecnologias.map((tec) => (
                <button
                  key={tec}
                  type="button"
                  className={`chip chip-boton ${tecnologia === tec ? "activo" : ""}`}
                  aria-pressed={tecnologia === tec}
                  onClick={() => setTecnologia(tecnologia === tec ? "" : tec)}
                >
                  {tec}
                </button>
              ))}
            </div>
          )}
        </Reveal>
      )}

      {visibles.length > 0 ? (
        <div className="grilla">
          {visibles.map((p, i) => (
            <TarjetaProyecto key={p.id} proyecto={p} indice={i} />
          ))}
        </div>
      ) : (
        <div className="vacio">
          <p>{t("proy.sinResultados")}</p>
          <button
            type="button"
            className="btn btn-suave"
            onClick={() => {
              setBusqueda("");
              setTecnologia("");
            }}
          >
            {t("proy.limpiar")}
          </button>
        </div>
      )}
    </Seccion>
  );
}
