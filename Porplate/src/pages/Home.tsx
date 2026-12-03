import { useIdioma } from "../ctx/idioma-ctx";
import { useSitio } from "../ctx/sitio-ctx";
import { useCabeza } from "../hooks/useCabeza";
import { seccionesVisibles } from "../lib/utiles";
import Certificados from "../components/Certificados";
import Contacto from "../components/Contacto";
import { ErrorCarga, Esqueleto } from "../components/Estados";
import Experiencia from "../components/Experiencia";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import Proyectos from "../components/Proyectos";
import Skills from "../components/Skills";

export default function Home() {
  const { sitio, cargando, error, recargar } = useSitio();
  const { t } = useIdioma();
  useCabeza(sitio?.perfil);

  if (!sitio) {
    return cargando ? (
      <Esqueleto />
    ) : (
      <ErrorCarga codigo={error ?? "error"} onReintentar={() => void recargar()} />
    );
  }

  const secciones = seccionesVisibles(sitio);

  return (
    <>
      <a className="saltar" href="#contenido">
        {t("saltar")}
      </a>
      <Navbar secciones={secciones} nombre={sitio.perfil.nombre} />
      <main id="contenido">
        <Hero perfil={sitio.perfil} secciones={secciones} />
        {secciones.includes("skills") && <Skills sitio={sitio} />}
        {secciones.includes("proyectos") && <Proyectos proyectos={sitio.proyectos} />}
        {secciones.includes("experiencia") && <Experiencia items={sitio.experiencia} />}
        {secciones.includes("certificados") && <Certificados certificados={sitio.certificados} />}
        {secciones.includes("contacto") && <Contacto perfil={sitio.perfil} />}
      </main>
      <Footer nombre={sitio.perfil.nombre} />
    </>
  );
}
