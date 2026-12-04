export type Portfolio = {
  id: string;
  slug: string;
  publicado: boolean;
  plantilla: string;
  created_at: string;
  updated_at: string;
};

async function obtenerToken(): Promise<string> {
  const authUrl = import.meta.env.VITE_NEON_AUTH_URL;

  const respuesta = await fetch(
    `${authUrl.replace(/\/$/, "")}/token`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!respuesta.ok) {
    throw new Error("Tu sesión no es válida.");
  }

  const datos = await respuesta.json();

  if (typeof datos.token !== "string") {
    throw new Error("No se pudo obtener el token.");
  }

  return datos.token;
}

// Pide algo a la API con la sesión del usuario. Todas las funciones de abajo usan esta.
async function pedirApi<T>(
  ruta: string,
  metodo = "GET",
  body?: object
): Promise<T> {
  const token = await obtenerToken();
  const apiUrl = import.meta.env.VITE_API_URL;

  let respuesta: Response;
  try {
    respuesta = await fetch(`${apiUrl.replace(/\/$/, "")}/api/portfolios${ruta}`, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No hay conexión con el servidor.");
  }

  // Un 204 (por ejemplo al borrar) no trae contenido.
  const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      (datos && typeof datos.error === "string" && datos.error) ||
        "No se pudo completar la solicitud."
    );
  }

  return datos as T;
}

export function listarPortfolios() {
  return pedirApi<Portfolio[]>("");
}

export function crearPortfolio(slug: string) {
  return pedirApi<Portfolio>("", "POST", { slug });
}

export type PerfilPortfolio = {
  portfolio_id: string;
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

const ruta = (id: string) => `/${encodeURIComponent(id)}`;

export function obtenerPerfil(id: string) {
  return pedirApi<PerfilPortfolio>(`${ruta(id)}/perfil`);
}

export function guardarPerfil(id: string, perfil: PerfilPortfolio) {
  return pedirApi<PerfilPortfolio>(`${ruta(id)}/perfil`, "PUT", perfil);
}

// ---------- Proyectos ----------

export type Proyecto = {
  id: string;
  portfolio_id: string;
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
  created_at: string;
};

// Lo que se manda al crear o editar un proyecto.
export type DatosProyecto = Omit<Proyecto, "id" | "portfolio_id" | "orden" | "created_at">;

export function listarProyectos(id: string) {
  return pedirApi<Proyecto[]>(`${ruta(id)}/proyectos`);
}

export function crearProyecto(id: string, datos: DatosProyecto) {
  return pedirApi<Proyecto>(`${ruta(id)}/proyectos`, "POST", datos);
}

export function editarProyecto(id: string, proyectoId: string, datos: DatosProyecto) {
  return pedirApi<Proyecto>(`${ruta(id)}/proyectos/${encodeURIComponent(proyectoId)}`, "PUT", datos);
}

export function eliminarProyecto(id: string, proyectoId: string) {
  return pedirApi<null>(`${ruta(id)}/proyectos/${encodeURIComponent(proyectoId)}`, "DELETE");
}

// ---------- Skills, idiomas, experiencia y certificados ----------
// Las cuatro secciones funcionan igual: una lista de elementos con id.

export type SeccionNombre = "skills" | "idiomas" | "experiencia" | "certificados";

export type ElementoSeccion = { id: string; [campo: string]: unknown };

export function listarSeccion(id: string, nombre: SeccionNombre) {
  return pedirApi<ElementoSeccion[]>(`${ruta(id)}/${nombre}`);
}

export function crearElemento(id: string, nombre: SeccionNombre, datos: object) {
  return pedirApi<ElementoSeccion>(`${ruta(id)}/${nombre}`, "POST", datos);
}

export function editarElemento(id: string, nombre: SeccionNombre, itemId: string, datos: object) {
  return pedirApi<ElementoSeccion>(`${ruta(id)}/${nombre}/${encodeURIComponent(itemId)}`, "PUT", datos);
}

export function eliminarElemento(id: string, nombre: SeccionNombre, itemId: string) {
  return pedirApi<null>(`${ruta(id)}/${nombre}/${encodeURIComponent(itemId)}`, "DELETE");
}

// ---------- Personalización del portfolio ----------

export type SeccionConfig =
  | "proyectos"
  | "skills"
  | "idiomas"
  | "experiencia"
  | "certificados"
  | "contacto";

export type ConfigPortfolio = {
  color_principal: string;
  tipografia: "Inter" | "Roboto" | "Poppins" | "Montserrat";
  tema: "claro" | "oscuro" | "automatico";
  idioma: "es" | "en";
  secciones_visibles: SeccionConfig[];
  orden_secciones: SeccionConfig[];
};

export function obtenerConfig(id: string) {
  return pedirApi<ConfigPortfolio>(
    `${ruta(id)}/config`
  );
}

export function guardarConfig(
  id: string,
  config: ConfigPortfolio
) {
  return pedirApi<ConfigPortfolio>(
    `${ruta(id)}/config`,
    "PUT",
    config
  );
}

export function cambiarPublicacion(
  id: string,
  publicado: boolean
) {
  return pedirApi<Portfolio>(
    `${ruta(id)}/publicacion`,
    "PATCH",
    { publicado }
  );
}

export type PortfolioPublico = {
  slug: string;
  plantilla: string;
  perfil: {
    nombre: string;
    rol_es: string;
    rol_en: string;
    bio_es: string;
    bio_en: string;
    ubicacion: string;
    foto: string;
    disponible: boolean;
  };
  config: ConfigPortfolio;
  proyectos: {
    title_es: string;
    title_en: string;
    description_es: string;
    description_en: string;
    image: string;
    repo: string;
    demo: string;
    tecnologias: string[];
    destacado: boolean;
  }[];
  skills: {
    nombre: string;
    categoria: string;
    icono: string;
  }[];
  idiomas: {
    nombre_es: string;
    nombre_en: string;
    nivel_es: string;
    nivel_en: string;
  }[];
  experiencia: {
    tipo: string;
    organizacion: string;
    rol_es: string;
    rol_en: string;
    desde: string;
    hasta: string;
    descripcion_es: string;
    descripcion_en: string;
  }[];
  certificados: {
    title: string;
    issuer: string;
    fecha: string;
    link: string;
    image: string;
  }[];
  contacto: {
    email: string;
    github: string;
    linkedin: string;
    twitter: string;
    sitio: string;
  } | null;
};

export async function obtenerPortfolioPublico(
  slug: string,
  signal?: AbortSignal
): Promise<PortfolioPublico> {
  const base = (
    import.meta.env.VITE_API_URL || ""
  ).replace(/\/+$/, "");

  const respuesta = await fetch(
    `${base}/api/publico/${encodeURIComponent(slug)}`,
    { signal, cache: "no-store" }
  );

  if (respuesta.status === 404) {
    throw new Error(
      "Este portfolio no existe o no está publicado."
    );
  }

  if (!respuesta.ok) {
    throw new Error("No se pudo cargar el portfolio.");
  }

  return respuesta.json();
}

export type ImagenPortfolio = {
  id: string;
  mime: string;
  tamano: number;
  url: string;
  created_at?: string;
};

export async function subirImagenPortfolio(
  portfolioId: string,
  archivo: Blob
): Promise<ImagenPortfolio> {
  const token = await obtenerToken();

  const base = (
    import.meta.env.VITE_API_URL || ""
  ).replace(/\/+$/, "");

  const respuesta = await fetch(
    `${base}/api/portfolios/${encodeURIComponent(portfolioId)}/imagenes`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": archivo.type,
      },
      body: archivo,
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.error || "No se pudo subir la imagen."
    );
  }

  return datos;
}

export async function obtenerImagenPortfolio(
  portfolioId: string,
  imagenId: string
): Promise<Blob> {
  const token = await obtenerToken();

  const base = (
    import.meta.env.VITE_API_URL || ""
  ).replace(/\/+$/, "");

  const respuesta = await fetch(
    `${base}/api/portfolios/${encodeURIComponent(portfolioId)}/imagenes/${encodeURIComponent(imagenId)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (!respuesta.ok) {
    throw new Error("No se pudo cargar la imagen.");
  }

  return respuesta.blob();
}

export function urlImagenPublica(
  valor: string,
  slug: string
): string | undefined {
  if (!valor) return undefined;

  const referencia =
    /^\/api\/portfolios\/([0-9a-f-]{36})\/imagenes\/([0-9a-f-]{36})$/.exec(valor);

  if (referencia) {
    const base = (
      import.meta.env.VITE_API_URL || ""
    ).replace(/\/+$/, "");

    return `${base}/api/publico/${encodeURIComponent(slug)}/imagenes/${encodeURIComponent(referencia[2])}`;
  }

  try {
    const url = new URL(valor);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

export type ImagenBiblioteca = {
  id: string;
  mime: string;
  tamano: number;
  created_at: string;
  en_uso: boolean;
  url: string;
};

export function listarImagenesPortfolio(id: string) {
  return pedirApi<ImagenBiblioteca[]>(
    `${ruta(id)}/imagenes`
  );
}

export function eliminarImagenPortfolio(
  id: string,
  imagenId: string
) {
  return pedirApi<{
    ok: boolean;
    mensaje: string;
  }>(
    `${ruta(id)}/imagenes/${encodeURIComponent(imagenId)}`,
    "DELETE"
  );
}
