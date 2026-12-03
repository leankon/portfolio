// Definición de cada tabla: qué campos tiene y cómo se validan.
// El CRUD genérico (crud.js), la importación y el panel usan estas mismas definiciones.

export const recursos = {
  idiomas: {
    tabla: "idiomas",
    campos: {
      nombre_es: { tipo: "texto", req: true, max: 60, et: "El idioma (ES)" },
      nombre_en: { tipo: "texto", max: 60, et: "El idioma (EN)" },
      nivel_es: { tipo: "texto", max: 60, et: "El nivel (ES)" },
      nivel_en: { tipo: "texto", max: 60, et: "El nivel (EN)" },
    },
  },

  skills: {
    tabla: "skills",
    campos: {
      nombre: { tipo: "texto", req: true, max: 60, et: "El nombre" },
      categoria: {
        tipo: "enum",
        valores: ["lenguaje", "framework", "herramienta"],
        et: "La categoría",
      },
      icono: { tipo: "slug", et: "El ícono" },
    },
  },

  proyectos: {
    tabla: "proyectos",
    campos: {
      title_es: { tipo: "texto", req: true, max: 120, et: "El título (ES)" },
      title_en: { tipo: "texto", max: 120, et: "El título (EN)" },
      description_es: { tipo: "texto", max: 1200, et: "La descripción (ES)" },
      description_en: { tipo: "texto", max: 1200, et: "La descripción (EN)" },
      image: { tipo: "imagen", et: "La imagen" },
      repo: { tipo: "url", et: "El link del repositorio" },
      demo: { tipo: "url", et: "El link de la demo" },
      tecnologias: { tipo: "lista", et: "Las tecnologías" },
      destacado: { tipo: "bool", et: "Destacado" },
    },
  },

  experiencia: {
    tabla: "experiencia",
    campos: {
      tipo: { tipo: "enum", valores: ["trabajo", "educacion"], et: "El tipo" },
      organizacion: { tipo: "texto", req: true, max: 120, et: "La organización" },
      rol_es: { tipo: "texto", req: true, max: 120, et: "El rol (ES)" },
      rol_en: { tipo: "texto", max: 120, et: "El rol (EN)" },
      desde: { tipo: "mes", et: "La fecha de inicio" },
      hasta: { tipo: "mes", et: "La fecha de fin" },
      descripcion_es: { tipo: "texto", max: 1200, et: "La descripción (ES)" },
      descripcion_en: { tipo: "texto", max: 1200, et: "La descripción (EN)" },
    },
  },

  certificados: {
    tabla: "certificados",
    campos: {
      title: { tipo: "texto", req: true, max: 160, et: "El título" },
      issuer: { tipo: "texto", req: true, max: 160, et: "Quién lo expidió" },
      fecha: { tipo: "mes", et: "La fecha" },
      link: { tipo: "url", et: "El link" },
      image: { tipo: "imagen", et: "La imagen" },
    },
  },
};

// Tablas de una sola fila.
export const perfilCampos = {
  nombre: { tipo: "texto", req: true, max: 100, et: "El nombre" },
  rol_es: { tipo: "texto", max: 120, et: "El rol (ES)" },
  rol_en: { tipo: "texto", max: 120, et: "El rol (EN)" },
  bio_es: { tipo: "texto", max: 2000, et: "La biografía (ES)" },
  bio_en: { tipo: "texto", max: 2000, et: "La biografía (EN)" },
  ubicacion: { tipo: "texto", max: 100, et: "La ubicación" },
  foto: { tipo: "imagen", et: "La foto" },
  disponible: { tipo: "bool", et: "Disponible" },
  email: { tipo: "email", et: "El email" },
  github: { tipo: "url", et: "El link de GitHub" },
  linkedin: { tipo: "url", et: "El link de LinkedIn" },
  twitter: { tipo: "url", et: "El link de X / Twitter" },
  sitio: { tipo: "url", et: "El link de tu sitio" },
};

export const SECCIONES = ["skills", "proyectos", "experiencia", "certificados", "contacto"];
