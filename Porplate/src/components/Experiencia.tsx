import type { Experiencia as ItemExperiencia } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";
import { rangoFechas } from "../lib/utiles";
import Reveal from "./Reveal";
import Seccion from "./Seccion";

export default function Experiencia({ items }: { items: ItemExperiencia[] }) {
  const { t, campo, lang } = useIdioma();

  const columnas = [
    { id: "trabajo", titulo: t("exp.trabajo"), items: items.filter((i) => i.tipo === "trabajo") },
    { id: "educacion", titulo: t("exp.educacion"), items: items.filter((i) => i.tipo === "educacion") },
  ].filter((c) => c.items.length > 0);

  return (
    <Seccion id="experiencia" eyebrow={t("exp.eyebrow")} titulo={t("exp.titulo")}>
      <div className={`timeline-cols ${columnas.length === 1 ? "una" : ""}`}>
        {columnas.map((columna) => (
          <div key={columna.id}>
            <h3 className="timeline-titulo">{columna.titulo}</h3>
            <ul className="timeline">
              {columna.items.map((item, i) => {
                const fechas = rangoFechas(item.desde, item.hasta, lang, t("exp.presente"));
                const descripcion = campo(item, "descripcion");
                return (
                  <Reveal key={item.id} como="li" className="timeline-item" retraso={Math.min(i, 4) * 80}>
                    <h4>{campo(item, "rol")}</h4>
                    <p className="timeline-org">{item.organizacion}</p>
                    {fechas && <p className="timeline-fecha">{fechas}</p>}
                    {descripcion && <p className="timeline-desc">{descripcion}</p>}
                  </Reveal>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Seccion>
  );
}
