// Consultas a la API pública de GitHub. No necesita clave: se hacen desde el navegador del admin.
// (GitHub permite unas 60 consultas por hora sin clave, de sobra para esto.)

import type { LenguajeGitHub } from "../data/tipos";

const API = "https://api.github.com";

export class GitHubError extends Error {}

// "https://github.com/usuario" -> "usuario"
export function usuarioDeGithub(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname !== "github.com" && u.hostname !== "www.github.com") return null;
    return u.pathname.split("/").filter(Boolean)[0] ?? null;
  } catch {
    return null;
  }
}

// "https://github.com/usuario/repo" -> { dueno, repo }
export function repoDeGithub(url: string): { dueno: string; repo: string } | null {
  let texto = url.trim();
  if (!texto) return null;
  if (!/^https?:\/\//i.test(texto)) texto = `https://${texto}`;
  try {
    const u = new URL(texto);
    if (u.hostname !== "github.com" && u.hostname !== "www.github.com") return null;
    const [dueno, repo] = u.pathname.split("/").filter(Boolean);
    if (!dueno || !repo) return null;
    return { dueno, repo: repo.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

async function pedirGitHub<T>(ruta: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + ruta, { headers: { Accept: "application/vnd.github+json" } });
  } catch {
    throw new GitHubError("No pude conectarme con GitHub.");
  }
  if (res.status === 404) throw new GitHubError("No encontré ese repositorio o usuario en GitHub.");
  if (res.status === 403 || res.status === 429) {
    throw new GitHubError("GitHub limitó las consultas por un rato. Probá de nuevo en unos minutos.");
  }
  if (!res.ok) throw new GitHubError(`GitHub respondió con un error (${res.status}).`);
  return (await res.json()) as T;
}

export type DatosRepo = {
  titulo: string;
  descripcion: string;
  repo: string;
  demo: string;
  tecnologias: string[];
};

type RepoGitHub = {
  name: string;
  description: string | null;
  homepage: string | null;
  html_url: string;
  topics?: string[];
  language: string | null;
  fork: boolean;
  archived: boolean;
};

function embellecer(nombre: string): string {
  const texto = nombre.replace(/[-_]+/g, " ").trim();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Trae los datos de un repositorio para autocompletar el formulario de un proyecto.
export async function datosDeRepo(dueno: string, repo: string): Promise<DatosRepo> {
  const [info, lenguajes] = await Promise.all([
    pedirGitHub<RepoGitHub>(`/repos/${dueno}/${repo}`),
    pedirGitHub<Record<string, number>>(`/repos/${dueno}/${repo}/languages`).catch(() => ({})),
  ]);

  const porBytes = Object.entries(lenguajes)
    .sort((a, b) => b[1] - a[1])
    .map(([nombre]) => nombre);

  const tecnologias: string[] = [];
  for (const t of [...porBytes.slice(0, 4), ...(info.topics ?? [])]) {
    const limpio = t.trim();
    if (limpio && !tecnologias.some((x) => x.toLowerCase() === limpio.toLowerCase())) {
      tecnologias.push(limpio);
    }
  }

  return {
    titulo: embellecer(info.name),
    descripcion: info.description ?? "",
    repo: info.html_url,
    demo: info.homepage ?? "",
    tecnologias: tecnologias.slice(0, 8),
  };
}

// Calcula los lenguajes más usados contando el lenguaje principal de cada repo propio.
// Es una sola consulta, así que no se pasa del límite de GitHub.
export async function lenguajesDelUsuario(usuario: string): Promise<LenguajeGitHub[]> {
  const repos = await pedirGitHub<RepoGitHub[]>(
    `/users/${usuario}/repos?per_page=100&type=owner&sort=pushed`
  );
  const propios = repos.filter((r) => !r.fork && !r.archived && r.language);
  if (propios.length === 0) {
    throw new GitHubError("No encontré repositorios públicos con un lenguaje detectado.");
  }

  const cuenta = new Map<string, number>();
  for (const r of propios) cuenta.set(r.language as string, (cuenta.get(r.language as string) ?? 0) + 1);

  return [...cuenta.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([nombre, repos]) => ({
      nombre,
      repos,
      porcentaje: Math.round((repos / propios.length) * 1000) / 10,
    }));
}
