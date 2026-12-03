// Datos de ejemplo para probar la plantilla. Se cargan desde Admin -> Ajustes -> "Cargar datos de ejemplo".
// Son ficticios: después los reemplazás por los tuyos.

export const ejemplo = {
  config: {
    acento: "#4f46e5",
    secciones: { skills: true, proyectos: true, experiencia: true, certificados: true, contacto: true },
    lenguajes_github: [
      { nombre: "TypeScript", repos: 8, porcentaje: 40 },
      { nombre: "JavaScript", repos: 6, porcentaje: 30 },
      { nombre: "Python", repos: 4, porcentaje: 20 },
      { nombre: "CSS", repos: 2, porcentaje: 10 },
    ],
  },
  perfil: {
    nombre: "Alex Rivera",
    rol_es: "Desarrollador full stack",
    rol_en: "Full stack developer",
    bio_es:
      "Construyo aplicaciones web de punta a punta: desde la base de datos hasta la interfaz. Me gusta el código simple, los detalles de diseño y aprender algo nuevo en cada proyecto.",
    bio_en:
      "I build web applications end to end, from the database to the interface. I like simple code, design details and learning something new with every project.",
    ubicacion: "Buenos Aires, Argentina",
    foto: "",
    disponible: true,
    email: "hola@ejemplo.com",
    github: "https://github.com/octocat",
    linkedin: "https://www.linkedin.com/",
    twitter: "",
    sitio: "",
  },
  idiomas: [
    { nombre_es: "Español", nombre_en: "Spanish", nivel_es: "Nativo", nivel_en: "Native" },
    { nombre_es: "Inglés", nombre_en: "English", nivel_es: "Intermedio", nivel_en: "Intermediate" },
  ],
  skills: [
    { nombre: "TypeScript", categoria: "lenguaje", icono: "typescript" },
    { nombre: "JavaScript", categoria: "lenguaje", icono: "javascript" },
    { nombre: "Python", categoria: "lenguaje", icono: "python" },
    { nombre: "SQL", categoria: "lenguaje", icono: "postgresql" },
    { nombre: "React", categoria: "framework", icono: "react" },
    { nombre: "Node.js", categoria: "framework", icono: "nodedotjs" },
    { nombre: "Express", categoria: "framework", icono: "express" },
    { nombre: "Vite", categoria: "framework", icono: "vite" },
    { nombre: "Git", categoria: "herramienta", icono: "git" },
    { nombre: "Docker", categoria: "herramienta", icono: "docker" },
    { nombre: "Vercel", categoria: "herramienta", icono: "vercel" },
    { nombre: "Figma", categoria: "herramienta", icono: "figma" },
  ],
  proyectos: [
    {
      title_es: "Gestor de tareas",
      title_en: "Task manager",
      description_es:
        "Aplicación para organizar tareas por proyecto, con etiquetas, fechas de entrega y sincronización entre dispositivos.",
      description_en:
        "App to organize tasks by project, with labels, due dates and sync across devices.",
      image: "",
      repo: "https://github.com/octocat/Hello-World",
      demo: "",
      tecnologias: ["React", "TypeScript", "PostgreSQL"],
      destacado: true,
    },
    {
      title_es: "API de recetas",
      title_en: "Recipes API",
      description_es:
        "API REST con autenticación, búsqueda por ingredientes y documentación generada automáticamente.",
      description_en:
        "REST API with authentication, ingredient search and automatically generated documentation.",
      image: "",
      repo: "https://github.com/octocat/Spoon-Knife",
      demo: "",
      tecnologias: ["Node.js", "Express", "PostgreSQL"],
      destacado: true,
    },
    {
      title_es: "Panel de métricas",
      title_en: "Metrics dashboard",
      description_es: "Panel con gráficos en tiempo real para seguir las ventas de una tienda online.",
      description_en: "Dashboard with real-time charts to follow the sales of an online store.",
      image: "",
      repo: "",
      demo: "https://example.com",
      tecnologias: ["React", "Vite", "CSS"],
      destacado: false,
    },
  ],
  experiencia: [
    {
      tipo: "trabajo",
      organizacion: "Estudio Ejemplo",
      rol_es: "Desarrollador web",
      rol_en: "Web developer",
      desde: "2024-03",
      hasta: "",
      descripcion_es: "Desarrollo de sitios y aplicaciones a medida para clientes de distintos rubros.",
      descripcion_en: "Development of custom websites and applications for clients in different fields.",
    },
    {
      tipo: "educacion",
      organizacion: "Instituto de Tecnología",
      rol_es: "Tecnicatura en Programación",
      rol_en: "Programming Technical Degree",
      desde: "2022-03",
      hasta: "2024-12",
      descripcion_es: "Formación en programación, bases de datos y desarrollo web.",
      descripcion_en: "Training in programming, databases and web development.",
    },
  ],
  certificados: [
    {
      title: "Desarrollo web full stack",
      issuer: "Academia Ejemplo",
      fecha: "2024-06",
      link: "https://example.com",
      image: "",
    },
    {
      title: "Fundamentos de bases de datos",
      issuer: "Plataforma Ejemplo",
      fecha: "2023-11",
      link: "",
      image: "",
    },
  ],
};
