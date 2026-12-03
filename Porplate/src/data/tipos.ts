// Los datos tienen la misma forma que devuelve la API (api/src/recursos.js).

export type SeccionId = "skills" | "proyectos" | "experiencia" | "certificados" | "contacto";

export const SECCIONES: SeccionId[] = [
  "skills",
  "proyectos",
  "experiencia",
  "certificados",
  "contacto",
];

export type LenguajeGitHub = { nombre: string; repos: number; porcentaje: number };

export type Config = {
  acento: string;
  secciones: Record<SeccionId, boolean>;
  lenguajes_github: LenguajeGitHub[];
  lenguajes_github_actualizado: string | null;
};

export type Perfil = {
  nombre: string;
  rol_es: string;
  rol_en: string;
  bio_es: string;
  bio_en: string;
  ubicacion: string;
  foto: string;
  disponible: boolean;
  email: string;
  github: string;
  linkedin: string;
  twitter: string;
  sitio: string;
};

export type Idioma = {
  id: number;
  nombre_es: string;
  nombre_en: string;
  nivel_es: string;
  nivel_en: string;
  orden: number;
};

export type Categoria = "lenguaje" | "framework" | "herramienta";

export type Skill = {
  id: number;
  nombre: string;
  categoria: Categoria;
  icono: string;
  orden: number;
};

export type Proyecto = {
  id: number;
  title_es: string;
  title_en: string;
  description_es: string;
  description_en: string;
  image: string;
  repo: string;
  demo: string;
  tecnologias: string[];
  destacado: boolean;
  orden: number;
};

export type Experiencia = {
  id: number;
  tipo: "trabajo" | "educacion";
  organizacion: string;
  rol_es: string;
  rol_en: string;
  desde: string;
  hasta: string;
  descripcion_es: string;
  descripcion_en: string;
  orden: number;
};

export type Certificado = {
  id: number;
  title: string;
  issuer: string;
  fecha: string;
  link: string;
  image: string;
  orden: number;
};

export type Sitio = {
  config: Config;
  perfil: Perfil;
  idiomas: Idioma[];
  skills: Skill[];
  proyectos: Proyecto[];
  experiencia: Experiencia[];
  certificados: Certificado[];
};
