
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

async function solicitar<T>(
  metodo: string,
  body?: object
): Promise<T> {
  const token = await obtenerToken();
  const apiUrl = import.meta.env.VITE_API_URL;

  const respuesta = await fetch(
    `${apiUrl.replace(/\/$/, "")}/api/portfolios`,
    {
      method: metodo,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: body ? JSON.stringify(body) : undefined,
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.error || "No se pudo completar la solicitud."
    );
  }

  return datos as T;
}

export function listarPortfolios() {
  return solicitar<Portfolio[]>("GET");
}

export function crearPortfolio(slug: string) {
  return solicitar<Portfolio>("POST", { slug });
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

async function solicitarPerfil<T>(
  id: string,
  metodo: string,
  body?: object
): Promise<T> {
  const token = await obtenerToken();
  const apiUrl = import.meta.env.VITE_API_URL;

  const respuesta = await fetch(
    `${apiUrl.replace(/\/$/, "")}/api/portfolios/${encodeURIComponent(id)}/perfil`,
    {
      method: metodo,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: body ? JSON.stringify(body) : undefined,
    }
  );

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.error || "Error al consultar el perfil.");
  }

  return datos as T;
}

export function obtenerPerfil(id: string) {
  return solicitarPerfil<PerfilPortfolio>(id, "GET");
}

export function guardarPerfil(
  id: string,
  perfil: PerfilPortfolio
) {
  return solicitarPerfil<PerfilPortfolio>(id, "PUT", perfil);
}
