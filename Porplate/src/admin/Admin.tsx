import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./admin.css";
import { useSitio } from "../ctx/sitio-ctx";
import { ApiError, claveAdmin, pedir } from "../lib/api";
import { BotonTema } from "../components/Controles";
import { ErrorCarga, Esqueleto } from "../components/Estados";
import { AdminCtx } from "./admin-ctx";
import AjustesAdmin from "./AjustesAdmin";
import PerfilAdmin from "./PerfilAdmin";
import {
  CertificadosAdmin,
  ExperienciaAdmin,
  IdiomasAdmin,
  ProyectosAdmin,
  SkillsAdmin,
} from "./secciones";

type Fase = "verificando" | "login" | "panel";
type Aviso = { texto: string; tipo: "ok" | "error" };

const PESTANAS = [
  { id: "perfil", nombre: "Perfil" },
  { id: "skills", nombre: "Skills" },
  { id: "idiomas", nombre: "Idiomas" },
  { id: "proyectos", nombre: "Proyectos" },
  { id: "experiencia", nombre: "Experiencia" },
  { id: "certificados", nombre: "Certificados" },
  { id: "ajustes", nombre: "Ajustes" },
] as const;
type PestanaId = (typeof PESTANAS)[number]["id"];

// ---------- Pantalla de clave ----------

function Login({ alEntrar }: { alEntrar: () => void }) {
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [verificando, setVerificando] = useState(false);

  async function entrar(evento: FormEvent) {
    evento.preventDefault();
    if (verificando || clave === "") return;
    setVerificando(true);
    setError("");
    claveAdmin.guardar(clave);
    try {
      await pedir("/api/admin/check", { admin: true });
      alEntrar();
    } catch (e) {
      claveAdmin.borrar();
      if (e instanceof ApiError && e.status === 401) setError("Clave incorrecta.");
      else if (e instanceof ApiError && e.status === 503) setError(e.message);
      else if (e instanceof ApiError && e.message === "no_api")
        setError("Falta configurar VITE_API_URL (la dirección de tu API). Mirá el README.");
      else setError("No pude conectarme con el servidor. Probá de nuevo.");
    } finally {
      setVerificando(false);
    }
  }

  return (
    <main className="login">
      <form className="login-caja" onSubmit={entrar}>
        <h1>Panel de administración</h1>
        <p className="tenue">Ingresá la clave que pusiste en la variable ADMIN_TOKEN.</p>
        <div className="campo">
          <label htmlFor="clave">Clave</label>
          <input
            id="clave"
            type="password"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            autoComplete="current-password"
            autoFocus
          />
        </div>
        {error && <p className="estado error">{error}</p>}
        <button type="submit" className="btn btn-primario" disabled={verificando || clave === ""}>
          {verificando ? "Verificando…" : "Entrar"}
        </button>
        <Link to="/" className="login-volver">
          ← Volver al portfolio
        </Link>
      </form>
    </main>
  );
}

// ---------- Panel ----------

export default function Admin() {
  const [fase, setFase] = useState<Fase>(claveAdmin.leer() ? "verificando" : "login");
  const [pestana, setPestana] = useState<PestanaId>("perfil");
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const temporizador = useRef<number | undefined>(undefined);
  const { sitio, cargando, error, recargar } = useSitio();

  // El panel no tiene que aparecer en los buscadores.
  useEffect(() => {
    document.title = "Admin";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  // Si ya había una clave guardada en esta pestaña, se comprueba que siga sirviendo.
  useEffect(() => {
    if (fase !== "verificando") return;
    pedir("/api/admin/check", { admin: true })
      .then(() => setFase("panel"))
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) claveAdmin.borrar();
        setFase("login");
      });
  }, [fase]);

  const cerrarSesion = useCallback(() => {
    claveAdmin.borrar();
    setFase("login");
  }, []);

  const avisar = useCallback((texto: string, tipo: "ok" | "error" = "ok") => {
    setAviso({ texto, tipo });
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), 3500);
  }, []);

  const mensajeDeError = useCallback(
    (e: unknown): string => {
      if (e instanceof ApiError) {
        if (e.status === 401) {
          cerrarSesion();
          return "La clave ya no es válida. Ingresá de nuevo.";
        }
        if (e.message === "network") return "No hay conexión con el servidor.";
        if (e.message === "no_api") return "Falta configurar VITE_API_URL.";
        return e.message;
      }
      return "Ocurrió un error inesperado.";
    },
    [cerrarSesion]
  );

  const valor = useMemo(() => ({ cerrarSesion, avisar, mensajeDeError }), [cerrarSesion, avisar, mensajeDeError]);

  if (fase === "verificando") return <Esqueleto />;
  if (fase === "login") return <Login alEntrar={() => setFase("panel")} />;

  return (
    <AdminCtx.Provider value={valor}>
      <div className="admin">
        <header className="admin-barra">
          <div className="contenedor admin-barra-interior">
            <strong>Administración</strong>
            <div className="admin-barra-acciones">
              <Link to="/" className="btn btn-suave btn-chico" target="_blank">
                Ver sitio
              </Link>
              <BotonTema />
            </div>
          </div>
          <nav className="contenedor admin-pestanas" aria-label="Secciones del panel">
            {PESTANAS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={pestana === p.id ? "activa" : ""}
                aria-current={pestana === p.id ? "page" : undefined}
                onClick={() => setPestana(p.id)}
              >
                {p.nombre}
              </button>
            ))}
          </nav>
        </header>

        <main className="contenedor admin-contenido">
          {!sitio ? (
            cargando ? (
              <Esqueleto />
            ) : (
              <ErrorCarga codigo={error ?? "error"} onReintentar={() => void recargar()} />
            )
          ) : (
            <>
              {pestana === "perfil" && <PerfilAdmin />}
              {pestana === "skills" && <SkillsAdmin />}
              {pestana === "idiomas" && <IdiomasAdmin />}
              {pestana === "proyectos" && <ProyectosAdmin />}
              {pestana === "experiencia" && <ExperienciaAdmin />}
              {pestana === "certificados" && <CertificadosAdmin />}
              {pestana === "ajustes" && <AjustesAdmin />}
            </>
          )}
        </main>

        {aviso && (
          <div className={`toast ${aviso.tipo}`} role="status" aria-live="polite">
            {aviso.texto}
          </div>
        )}
      </div>
    </AdminCtx.Provider>
  );
}
