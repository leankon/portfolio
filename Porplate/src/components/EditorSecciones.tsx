import EditorSeccion, { type ConfigSeccion } from "./EditorSeccion";

const texto = (v: unknown) => String(v ?? "");

const CONFIGS: ConfigSeccion[] = [
  {
    nombre: "skills",
    titulo: "Skills",
    singular: "skill",
    vacio: "Todavía no cargaste skills.",
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true, max: 60, placeholder: "React" },
      {
        nombre: "categoria",
        etiqueta: "Categoría",
        tipo: "select",
        opciones: [
          { valor: "lenguaje", etiqueta: "Lenguaje de programación" },
          { valor: "framework", etiqueta: "Framework o librería" },
          { valor: "herramienta", etiqueta: "Herramienta" },
        ],
      },
      {
        nombre: "icono",
        etiqueta: "Ícono",
        tipo: "texto",
        completo: true,
        placeholder: "react",
        ayuda: "Nombre del ícono en simpleicons.org, en minúsculas. Opcional.",
      },
    ],
    inicial: { nombre: "", categoria: "lenguaje", icono: "" },
    resumen: (e) => ({ titulo: texto(e.nombre), detalle: texto(e.categoria) }),
  },
  {
    nombre: "idiomas",
    titulo: "Idiomas",
    singular: "idioma",
    vacio: "Todavía no cargaste idiomas.",
    campos: [
      { nombre: "nombre_es", etiqueta: "Idioma (español)", tipo: "texto", obligatorio: true, max: 60, placeholder: "Inglés" },
      { nombre: "nombre_en", etiqueta: "Idioma (inglés)", tipo: "texto", max: 60, placeholder: "English" },
      { nombre: "nivel_es", etiqueta: "Nivel (español)", tipo: "texto", max: 60, placeholder: "Intermedio" },
      { nombre: "nivel_en", etiqueta: "Nivel (inglés)", tipo: "texto", max: 60, placeholder: "Intermediate" },
    ],
    inicial: { nombre_es: "", nombre_en: "", nivel_es: "", nivel_en: "" },
    resumen: (e) => ({ titulo: texto(e.nombre_es), detalle: texto(e.nivel_es) }),
  },
  {
    nombre: "experiencia",
    titulo: "Experiencia y educación",
    singular: "experiencia",
    vacio: "Todavía no cargaste experiencia ni estudios.",
    campos: [
      {
        nombre: "tipo",
        etiqueta: "Tipo",
        tipo: "select",
        completo: true,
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
      { nombre: "descripcion_es", etiqueta: "Descripción (español)", tipo: "textarea", completo: true, max: 1200 },
      { nombre: "descripcion_en", etiqueta: "Descripción (inglés)", tipo: "textarea", completo: true, max: 1200 },
    ],
    inicial: { tipo: "trabajo", organizacion: "", rol_es: "", rol_en: "", desde: "", hasta: "", descripcion_es: "", descripcion_en: "" },
    resumen: (e) => ({
      titulo: `${texto(e.rol_es)} — ${texto(e.organizacion)}`,
      detalle: `${e.tipo === "educacion" ? "Educación" : "Trabajo"} · ${texto(e.desde)}${e.desde || e.hasta ? " → " : ""}${texto(e.hasta) || (e.desde ? "presente" : "")}`,
    }),
  },
  {
    nombre: "certificados",
    titulo: "Certificados",
    singular: "certificado",
    vacio: "Todavía no cargaste certificados.",
    campos: [
      { nombre: "title", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 160, completo: true },
      { nombre: "issuer", etiqueta: "Quién lo expidió", tipo: "texto", obligatorio: true, max: 160 },
      { nombre: "fecha", etiqueta: "Fecha", tipo: "mes" },
      { nombre: "link", etiqueta: "Link para verificarlo", tipo: "texto", completo: true, placeholder: "https://…" },
      { nombre: "image", etiqueta: "Link de la imagen", tipo: "texto", completo: true, placeholder: "https://…" },
    ],
    inicial: { title: "", issuer: "", fecha: "", link: "", image: "" },
    resumen: (e) => ({ titulo: texto(e.title), detalle: texto(e.issuer) }),
  },
];

export default function EditorSecciones({ portfolioId }: { portfolioId: string }) {
  return (
    <>
      {CONFIGS.map((config) => (
        <EditorSeccion key={config.nombre} portfolioId={portfolioId} config={config} />
      ))}
    </>
  );
}
