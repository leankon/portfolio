import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { SECCIONES, type SeccionId } from "../data/tipos";
import { useSitio } from "../ctx/sitio-ctx";
import { pedir } from "../lib/api";
import { GitHubError, lenguajesDelUsuario, usuarioDeGithub } from "../lib/github";
import { textoSobre } from "../lib/utiles";
import { useAdmin } from "./admin-ctx";

const NOMBRES_SECCION: Record<SeccionId, string> = {
  skills: "Skills e idiomas",
  proyectos: "Proyectos",
  experiencia: "Experiencia y educación",
  certificados: "Certificados",
  contacto: "Formulario de contacto",
};

const MUESTRAS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#a855f7", "#111827"];

function descargarJson(nombre: string, datos: unknown) {
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
}

export default function AjustesAdmin() {
  const { sitio, recargar } = useSitio();
  const { avisar, mensajeDeError, cerrarSesion } = useAdmin();
  const guardado = sitio?.config.acento ?? "#4f46e5";
  const [color, setColor] = useState(guardado);
  const [ocupado, setOcupado] = useState("");
  const guardadoRef = useRef(guardado);
  useEffect(() => {
    guardadoRef.current = guardado;
  }, [guardado]);

  // Vista previa del color mientras se elige; si no se guarda, al salir vuelve al que estaba.
  useEffect(() => {
    const raiz = document.documentElement.style;
    raiz.setProperty("--acento", color);
    raiz.setProperty("--sobre-acento", textoSobre(color));
  }, [color]);
  useEffect(
    () => () => {
      const raiz = document.documentElement.style;
      raiz.setProperty("--acento", guardadoRef.current);
      raiz.setProperty("--sobre-acento", textoSobre(guardadoRef.current));
    },
    []
  );

  if (!sitio) return null;
  const { config, perfil } = sitio;

  async function ejecutar(nombre: string, tarea: () => Promise<string | void>) {
    if (ocupado) return;
    setOcupado(nombre);
    try {
      const mensaje = await tarea();
      if (mensaje) avisar(mensaje);
    } catch (e) {
      avisar(e instanceof GitHubError ? e.message : mensajeDeError(e), "error");
    } finally {
      setOcupado("");
    }
  }

  const guardarColor = () =>
    ejecutar("color", async () => {
      await pedir("/api/config", { method: "PUT", body: { acento: color }, admin: true });
      await recargar();
      return "Color guardado";
    });

  const cambiarSeccion = (id: SeccionId, activa: boolean) =>
    ejecutar("seccion", async () => {
      await pedir("/api/config", { method: "PUT", body: { secciones: { [id]: activa } }, admin: true });
      await recargar();
    });

  const actualizarLenguajes = () =>
    ejecutar("lenguajes", async () => {
      const usuario = usuarioDeGithub(perfil.github);
      if (!usuario) throw new GitHubError("Primero cargá tu link de GitHub en la pestaña Perfil.");
      const lenguajes = await lenguajesDelUsuario(usuario);
      await pedir("/api/config", { method: "PUT", body: { lenguajes_github: lenguajes }, admin: true });
      await recargar();
      return `Lenguajes actualizados (${lenguajes.length})`;
    });

  const exportar = () =>
    ejecutar("exportar", async () => {
      const datos = await pedir<unknown>("/api/admin/export", { admin: true });
      descargarJson(`portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`, datos);
      return "Copia descargada";
    });

  async function importar(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo) return;
    let datos: unknown;
    try {
      datos = JSON.parse(await archivo.text());
    } catch {
      avisar("Ese archivo no es un JSON válido.", "error");
      return;
    }
    if (!window.confirm("Esto reemplaza TODO el contenido actual por el del archivo. ¿Seguimos?")) return;
    await ejecutar("importar", async () => {
      await pedir("/api/admin/import", { method: "POST", body: datos, admin: true });
      await recargar();
      return "Copia restaurada";
    });
  }

  const cargarEjemplo = async () => {
    if (!window.confirm("Esto reemplaza TODO el contenido actual por datos de ejemplo. ¿Seguimos?")) return;
    await ejecutar("ejemplo", async () => {
      await pedir("/api/admin/ejemplo", { method: "POST", body: {}, admin: true });
      await recargar();
      return "Datos de ejemplo cargados";
    });
  };

  return (
    <section className="admin-seccion">
      <div className="admin-seccion-cab">
        <div>
          <h2>Ajustes</h2>
          <p className="tenue">Color, secciones y copias de seguridad.</p>
        </div>
      </div>

      <div className="admin-panel ajuste">
        <h3>Color de acento</h3>
        <p className="tenue">Se usa en botones, links y detalles. La página elige sola el color del texto para que se lea bien.</p>
        <div className="selector-color">
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Elegir color" />
          <code>{color}</code>
          <div className="muestras">
            {MUESTRAS.map((m) => (
              <button
                key={m}
                type="button"
                className={`muestra ${m === color ? "activa" : ""}`}
                style={{ background: m }}
                onClick={() => setColor(m)}
                aria-label={`Color ${m}`}
              />
            ))}
          </div>
          <button type="button" className="btn btn-primario btn-chico" onClick={() => void guardarColor()} disabled={color === guardado || ocupado !== ""}>
            Guardar color
          </button>
        </div>
      </div>

      <div className="admin-panel ajuste">
        <h3>Secciones visibles</h3>
        <p className="tenue">Apagá lo que no quieras mostrar. Las secciones vacías no aparecen aunque estén activadas.</p>
        <ul className="interruptores">
          {SECCIONES.map((id) => (
            <li key={id}>
              <label className="interruptor">
                <input
                  type="checkbox"
                  checked={config.secciones[id]}
                  onChange={(e) => void cambiarSeccion(id, e.target.checked)}
                  disabled={ocupado !== ""}
                />
                <span>{NOMBRES_SECCION[id]}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="admin-panel ajuste">
        <h3>Lenguajes más usados en GitHub</h3>
        <p className="tenue">
          Cuenta el lenguaje principal de tus repositorios públicos (sin forks) y arma el gráfico de la sección Skills. Usa tu link de GitHub del Perfil.
        </p>
        {config.lenguajes_github.length > 0 && (
          <p className="chips-linea">
            {config.lenguajes_github.map((l) => `${l.nombre} ${l.porcentaje}%`).join(" · ")}
          </p>
        )}
        {config.lenguajes_github_actualizado && (
          <p className="tenue">Última actualización: {new Date(config.lenguajes_github_actualizado).toLocaleString("es")}</p>
        )}
        <button type="button" className="btn btn-suave" onClick={() => void actualizarLenguajes()} disabled={ocupado !== ""}>
          {ocupado === "lenguajes" ? "Consultando GitHub…" : "Actualizar desde mi GitHub"}
        </button>
      </div>

      <div className="admin-panel ajuste">
        <h3>Copia de seguridad</h3>
        <p className="tenue">
          Descargá todos tus datos en un archivo, o restauralos desde uno. Las imágenes subidas no van dentro del archivo: quedan guardadas en tu base de datos.
        </p>
        <div className="fila-botones">
          <button type="button" className="btn btn-suave" onClick={() => void exportar()} disabled={ocupado !== ""}>
            Descargar copia
          </button>
          <label className={`btn btn-suave ${ocupado !== "" ? "deshabilitado" : ""}`}>
            Restaurar desde un archivo
            <input type="file" accept="application/json,.json" hidden onChange={(e) => void importar(e)} disabled={ocupado !== ""} />
          </label>
        </div>
      </div>

      <div className="admin-panel ajuste">
        <h3>Datos de ejemplo</h3>
        <p className="tenue">Para probar cómo queda la página con contenido. Reemplaza todo lo que tengas cargado.</p>
        <button type="button" className="btn btn-suave" onClick={() => void cargarEjemplo()} disabled={ocupado !== ""}>
          Cargar datos de ejemplo
        </button>
      </div>

      <div className="admin-panel ajuste">
        <h3>Sesión</h3>
        <button type="button" className="btn btn-suave" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>
    </section>
  );
}
