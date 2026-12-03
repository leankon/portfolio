// Cliente de la API: todos los pedidos al servidor pasan por acá.

// VITE_API_URL se escribe sin barra al final, pero por las dudas se la sacamos.
export const BASE_API: string = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.status = status;
  }
}

// ---------- Clave del admin (dura mientras la pestaña esté abierta) ----------

const CLAVE_ADMIN = "porplate-admin";

export const claveAdmin = {
  leer(): string {
    try {
      return sessionStorage.getItem(CLAVE_ADMIN) ?? "";
    } catch {
      return "";
    }
  },
  guardar(valor: string) {
    try {
      sessionStorage.setItem(CLAVE_ADMIN, valor);
    } catch {
      /* sin almacenamiento: la clave se pedirá de nuevo al recargar */
    }
  },
  borrar() {
    try {
      sessionStorage.removeItem(CLAVE_ADMIN);
    } catch {
      /* nada que borrar */
    }
  },
};

// ---------- Pedidos ----------

type Opciones = {
  method?: string;
  body?: unknown; // se manda como JSON
  imagen?: Blob; // se manda tal cual (para subir imágenes)
  admin?: boolean; // agrega la clave del admin
};

export async function pedir<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  if (BASE_API === "") throw new ApiError(0, "no_api");

  const headers: Record<string, string> = {};
  if (opciones.admin) headers["X-Admin-Token"] = claveAdmin.leer();

  let cuerpo: BodyInit | undefined;
  if (opciones.imagen) {
    headers["Content-Type"] = opciones.imagen.type;
    cuerpo = opciones.imagen;
  } else if (opciones.body !== undefined) {
    headers["Content-Type"] = "application/json";
    cuerpo = JSON.stringify(opciones.body);
  }

  let res: Response;
  try {
    res = await fetch(BASE_API + ruta, { method: opciones.method ?? "GET", headers, body: cuerpo });
  } catch {
    throw new ApiError(0, "network");
  }

  if (res.status === 204) return undefined as T;
  const datos: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const mensaje =
      datos && typeof datos === "object" && "error" in datos ? String(datos.error) : "error";
    throw new ApiError(res.status, mensaje);
  }
  return datos as T;
}

// ---------- Links e imágenes ----------

// Las imágenes subidas desde el admin se guardan como "/api/imagenes/3": hay que anteponer la dirección de la API.
export function imgUrl(src: string): string {
  if (!src) return "";
  return src.startsWith("/api/") ? BASE_API + src : src;
}

// Antes de poner un link en la página, se confirma que sea http o https
// (así un "javascript:..." nunca llega a un href). Devuelve null si no sirve.
export function urlSegura(url: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
