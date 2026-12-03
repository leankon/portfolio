import { useState } from "react";
import { useSitio } from "../ctx/sitio-ctx";
import { datosDeRepo, GitHubError, repoDeGithub } from "../lib/github";
import { rangoFechas } from "../lib/utiles";
import { IGitHub } from "../components/Iconos";
import type { CampoDef, Valores } from "./campos";
import Listado from "./Listado";

const comoTexto = (v: unknown) => (typeof v === "string" ? v : "");

// ---------- Skills ----------

const CATEGORIAS = [
  { valor: "lenguaje", etiqueta: "Lenguaje de programación" },
  { valor: "framework", etiqueta: "Framework o librería" },
  { valor: "herramienta", etiqueta: "Herramienta" },
];

export function SkillsAdmin() {
  const { sitio } = useSitio();
  if (!sitio) return null;
  const campos: CampoDef[] = [
    { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true, max: 60, placeholder: "React" },
    { nombre: "categoria", etiqueta: "Categoría", tipo: "select", opciones: CATEGORIAS },
    {
      nombre: "icono",
      etiqueta: "Ícono",
      tipo: "icono",
      completo: true,
      ayuda: "Se completa solo según el nombre. Si tu tecnología no tiene ícono, se muestra solo el texto.",
    },
  ];
  return (
    <Listado
      recurso="skills"
      singular="skill"
      titulo="Skills"
      descripcion="Lenguajes, frameworks y herramientas que usás."
      items={sitio.skills}
      campos={campos}
      valoresIniciales={{ nombre: "", categoria: "lenguaje", icono: "" }}
      resumen={(s) => ({
        titulo: s.nombre,
        detalle: CATEGORIAS.find((c) => c.valor === s.categoria)?.etiqueta,
      })}
    />
  );
}

// ---------- Idiomas ----------

export function IdiomasAdmin() {
  const { sitio } = useSitio();
  if (!sitio) return null;
  const campos: CampoDef[] = [
    { nombre: "nombre_es", etiqueta: "Idioma (español)", tipo: "texto", obligatorio: true, max: 60, placeholder: "Inglés" },
    { nombre: "nombre_en", etiqueta: "Idioma (inglés)", tipo: "texto", max: 60, placeholder: "English" },
    { nombre: "nivel_es", etiqueta: "Nivel (español)", tipo: "texto", max: 60, placeholder: "Intermedio" },
    { nombre: "nivel_en", etiqueta: "Nivel (inglés)", tipo: "texto", max: 60, placeholder: "Intermediate" },
  ];
  return (
    <Listado
      recurso="idiomas"
      singular="idioma"
      titulo="Idiomas"
      descripcion="Los idiomas que hablás."
      items={sitio.idiomas}
      campos={campos}
      valoresIniciales={{ nombre_es: "", nombre_en: "", nivel_es: "", nivel_en: "" }}
      resumen={(i) => ({ titulo: i.nombre_es, detalle: i.nivel_es })}
    />
  );
}

// ---------- Proyectos ----------

// Pegás el link de un repo de GitHub y completa el formulario (solo lo que esté vacío).
function AutocompletarGitHub({
  valores,
  cambiar,
}: {
  valores: Valores;
  cambiar: (nombre: string, valor: unknown) => void;
}) {
  const [url, setUrl] = useState(comoTexto(valores.repo));
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; tipo: "ok" | "error" } | null>(null);

  async function autocompletar() {
    const repo = repoDeGithub(url);
    if (!repo) {
      setMensaje({ texto: "Pegá un link como https://github.com/usuario/repositorio", tipo: "error" });
      return;
    }
    setCargando(true);
    setMensaje(null);
    try {
      const datos = await datosDeRepo(repo.dueno, repo.repo);
      cambiar("repo", datos.repo);
      if (!comoTexto(valores.title_es)) cambiar("title_es", datos.titulo);
      if (!comoTexto(valores.description_es) && datos.descripcion) cambiar("description_es", datos.descripcion);
      if (!comoTexto(valores.demo) && datos.demo) cambiar("demo", datos.demo);

      const actuales = Array.isArray(valores.tecnologias) ? (valores.tecnologias as string[]) : [];
      const mezcla = [...actuales];
      for (const tec of datos.tecnologias) {
        if (!mezcla.some((m) => m.toLowerCase() === tec.toLowerCase())) mezcla.push(tec);
      }
      cambiar("tecnologias", mezcla.slice(0, 20));
      setMensaje({
        texto: "Listo. Revisá los datos y completá la versión en inglés, que GitHub no la tiene.",
        tipo: "ok",
      });
    } catch (e) {
      setMensaje({ texto: e instanceof GitHubError ? e.message : "No pude consultar GitHub.", tipo: "error" });
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="autocompletar">
      <label htmlFor="gh-url">
        <IGitHub size={16} /> Autocompletar desde GitHub
      </label>
      <div className="autocompletar-fila">
        <input
          id="gh-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com/usuario/repositorio"
        />
        <button type="button" className="btn btn-suave btn-chico" onClick={() => void autocompletar()} disabled={cargando}>
          {cargando ? "Buscando…" : "Autocompletar"}
        </button>
      </div>
      {mensaje && <p className={`estado ${mensaje.tipo}`}>{mensaje.texto}</p>}
    </div>
  );
}

export function ProyectosAdmin() {
  const { sitio } = useSitio();
  if (!sitio) return null;
  const campos: CampoDef[] = [
    { nombre: "title_es", etiqueta: "Título (español)", tipo: "texto", obligatorio: true, max: 120 },
    { nombre: "title_en", etiqueta: "Título (inglés)", tipo: "texto", max: 120, ayuda: "Si lo dejás vacío, se usa el de español." },
    { nombre: "description_es", etiqueta: "Descripción (español)", tipo: "textarea", completo: true },
    { nombre: "description_en", etiqueta: "Descripción (inglés)", tipo: "textarea", completo: true },
    { nombre: "image", etiqueta: "Imagen", tipo: "imagen", completo: true, maxLado: 1400 },
    { nombre: "repo", etiqueta: "Link del código", tipo: "url", placeholder: "github.com/usuario/repo" },
    { nombre: "demo", etiqueta: "Link de la demo", tipo: "url", placeholder: "mi-proyecto.vercel.app" },
    { nombre: "tecnologias", etiqueta: "Tecnologías", tipo: "tags", completo: true },
    { nombre: "destacado", etiqueta: "Destacado", tipo: "bool", placeholder: "Mostrarlo primero, con una estrella" },
  ];
  return (
    <Listado
      recurso="proyectos"
      singular="proyecto"
      titulo="Proyectos"
      descripcion="Los destacados aparecen primero en la página."
      items={sitio.proyectos}
      campos={campos}
      valoresIniciales={{
        title_es: "",
        title_en: "",
        description_es: "",
        description_en: "",
        image: "",
        repo: "",
        demo: "",
        tecnologias: [],
        destacado: false,
      }}
      resumen={(p) => ({
        titulo: `${p.destacado ? "★ " : ""}${p.title_es}`,
        detalle: p.tecnologias.join(" · "),
        imagen: p.image,
      })}
      extra={(valores, cambiar) => <AutocompletarGitHub valores={valores} cambiar={cambiar} />}
    />
  );
}

// ---------- Experiencia y educación ----------

export function ExperienciaAdmin() {
  const { sitio } = useSitio();
  if (!sitio) return null;
  const campos: CampoDef[] = [
    {
      nombre: "tipo",
      etiqueta: "Tipo",
      tipo: "select",
      opciones: [
        { valor: "trabajo", etiqueta: "Experiencia laboral" },
        { valor: "educacion", etiqueta: "Educación" },
      ],
    },
    { nombre: "organizacion", etiqueta: "Empresa o institución", tipo: "texto", obligatorio: true, max: 120 },
    { nombre: "rol_es", etiqueta: "Rol o título (español)", tipo: "texto", obligatorio: true, max: 120 },
    { nombre: "rol_en", etiqueta: "Rol o título (inglés)", tipo: "texto", max: 120 },
    { nombre: "desde", etiqueta: "Desde", tipo: "mes" },
    { nombre: "hasta", etiqueta: "Hasta", tipo: "mes", ayuda: "Dejalo vacío si todavía seguís ahí." },
    { nombre: "descripcion_es", etiqueta: "Descripción (español)", tipo: "textarea", completo: true },
    { nombre: "descripcion_en", etiqueta: "Descripción (inglés)", tipo: "textarea", completo: true },
  ];
  return (
    <Listado
      recurso="experiencia"
      singular="experiencia"
      titulo="Experiencia y educación"
      descripcion="Tu trayectoria, de trabajo y de estudio."
      items={sitio.experiencia}
      campos={campos}
      valoresIniciales={{
        tipo: "trabajo",
        organizacion: "",
        rol_es: "",
        rol_en: "",
        desde: "",
        hasta: "",
        descripcion_es: "",
        descripcion_en: "",
      }}
      resumen={(e) => ({
        titulo: `${e.rol_es} — ${e.organizacion}`,
        detalle: `${e.tipo === "trabajo" ? "Trabajo" : "Educación"} · ${rangoFechas(e.desde, e.hasta, "es", "Presente")}`,
      })}
    />
  );
}

// ---------- Certificados ----------

export function CertificadosAdmin() {
  const { sitio } = useSitio();
  if (!sitio) return null;
  const campos: CampoDef[] = [
    { nombre: "title", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 160, completo: true },
    { nombre: "issuer", etiqueta: "Quién lo expidió", tipo: "texto", obligatorio: true, max: 160 },
    { nombre: "fecha", etiqueta: "Fecha", tipo: "mes" },
    { nombre: "link", etiqueta: "Link para verificarlo", tipo: "url", completo: true },
    { nombre: "image", etiqueta: "Imagen", tipo: "imagen", completo: true, maxLado: 1400 },
  ];
  return (
    <Listado
      recurso="certificados"
      singular="certificado"
      titulo="Certificados"
      descripcion="Diplomas y certificaciones."
      items={sitio.certificados}
      campos={campos}
      valoresIniciales={{ title: "", issuer: "", fecha: "", link: "", image: "" }}
      resumen={(c) => ({ titulo: c.title, detalle: c.issuer, imagen: c.image })}
    />
  );
}
