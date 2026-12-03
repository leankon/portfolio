import { useState } from "react";
import type { Certificado } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";
import { imgUrl, urlSegura } from "../lib/api";
import { mesLegible } from "../lib/utiles";
import { IDiploma, IExterno } from "./Iconos";
import Reveal from "./Reveal";
import Seccion from "./Seccion";

function TarjetaCertificado({ certificado, indice }: { certificado: Certificado; indice: number }) {
  const { t, lang } = useIdioma();
  const [imagenRota, setImagenRota] = useState(false);
  const link = urlSegura(certificado.link);
  const imagen = certificado.image && !imagenRota ? imgUrl(certificado.image) : "";
  const fecha = mesLegible(certificado.fecha, lang);

  return (
    <Reveal como="article" className="tarjeta-envoltorio" retraso={Math.min(indice, 5) * 70}>
      <div className="tarjeta">
        <div className="tarjeta-media">
          {imagen ? (
            <img src={imagen} alt="" loading="lazy" onError={() => setImagenRota(true)} />
          ) : (
            <div className="tarjeta-vacia tarjeta-vacia-icono" aria-hidden="true">
              <IDiploma size={44} />
            </div>
          )}
        </div>
        <div className="tarjeta-cuerpo">
          <h3>{certificado.title}</h3>
          <p className="tarjeta-desc">
            {certificado.issuer}
            {fecha && <span className="tenue"> · {fecha}</span>}
          </p>
          {link && (
            <div className="tarjeta-links">
              <a href={link} target="_blank" rel="noopener noreferrer">
                <IExterno size={16} />
                {t("cert.ver")}
              </a>
            </div>
          )}
        </div>
      </div>
    </Reveal>
  );
}

export default function Certificados({ certificados }: { certificados: Certificado[] }) {
  const { t } = useIdioma();
  return (
    <Seccion id="certificados" eyebrow={t("cert.eyebrow")} titulo={t("cert.titulo")}>
      <div className="grilla grilla-angosta">
        {certificados.map((c, i) => (
          <TarjetaCertificado key={c.id} certificado={c} indice={i} />
        ))}
      </div>
    </Seccion>
  );
}
