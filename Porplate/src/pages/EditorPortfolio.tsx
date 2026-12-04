import EditorConfig from "../components/EditorConfig";
import { useEffect, useState, type FormEvent } from "react";
import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";
import { authClient } from "../lib/auth";
import {
  obtenerPerfil,
  guardarPerfil,
  type PerfilPortfolio,
} from "../lib/portfolios";
import EditorProyectos from "../components/EditorProyectos";
import EditorSecciones from "../components/EditorSecciones";
import "../admin/admin.css";

export default function EditorPortfolio() {
  const { id } = useParams();
  const { data: session, isPending, error: errorSesion } =
    authClient.useSession();

  const usuarioId = session?.user?.id;

  const [perfil, setPerfil] = useState<PerfilPortfolio | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (!id || !usuarioId) return;

    let activo = true;
    setCargando(true);
    setPerfil(null);
    setError("");

    obtenerPerfil(id)
      .then((datos) => {
        if (activo) setPerfil(datos);
      })
      .catch((err) => {
        if (activo) setError(err.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [id, usuarioId]);

  function cambiar<K extends keyof PerfilPortfolio>(
    campo: K,
    valor: PerfilPortfolio[K]
  ) {
    setPerfil((anterior) =>
      anterior
        ? { ...anterior, [campo]: valor }
        : null
    );

    setAviso("");
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();

    if (!id || !perfil) return;

    setGuardando(true);
    setError("");
    setAviso("");

    try {
      const actualizado = await guardarPerfil(id, perfil);
      setPerfil(actualizado);
      setAviso("Cambios guardados correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron guardar los cambios."
      );
    } finally {
      setGuardando(false);
    }
  }

  if (isPending) {
    return <main className="login">Cargando sesión...</main>;
  }

  if (errorSesion) {
    return <main className="login">Error de sesión.</main>;
  }

  if (!session?.user) {
    return <Navigate to="/login" replace />;
  }

  if (!id) {
    return <Navigate to="/dashboard" replace />;
  }

  if (cargando) {
    return <main className="login">Cargando portfolio...</main>;
  }

  if (!perfil) {
    return (
      <main className="contenedor">
        <p role="alert">{error || "Portfolio no encontrado."}</p>
        <Link to="/dashboard">Volver al dashboard</Link>
      </main>
    );
  }

  return (
    <main className="contenedor">
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "30px 0",
        }}
      >
        <h2>Porplate.</h2>
        <Link to="/dashboard" className="btn btn-suave">
          Volver al dashboard
        </Link>
      </header>

      <h1>Editar portfolio</h1>
      <p className="tenue">
        Personalizá tu información.
      </p>

      <form
        onSubmit={guardar}
        style={{
          display: "grid",
          gap: "20px",
          margin: "30px 0",
        }}
      >
        <fieldset disabled={guardando} style={{
          border: 0,
          padding: 0,
          display: "grid",
          gap: "20px",
        }}>
          <h2>Información personal</h2>

          <div className="campo">
            <label htmlFor="nombre">Nombre</label>
            <input
              id="nombre"
              value={perfil.nombre}
              onChange={(e) =>
                cambiar("nombre", e.target.value)
              }
              required
              maxLength={100}
            />
          </div>

          <div className="campo">
            <label htmlFor="rol">Profesión (ES)</label>
            <input
              id="rol"
              value={perfil.rol_es}
              onChange={(e) =>
                cambiar("rol_es", e.target.value)
              }
            />
          </div>

          <div className="campo">
            <label htmlFor="rol_en">Profesión (EN)</label>
            <input
              id="rol_en"
              value={perfil.rol_en}
              onChange={(e) =>
                cambiar("rol_en", e.target.value)
              }
            />
          </div>

          <div className="campo">
            <label htmlFor="bio">Biografía (ES)</label>
            <textarea
              id="bio"
              rows={5}
              value={perfil.bio_es}
              onChange={(e) =>
                cambiar("bio_es", e.target.value)
              }
            />
          </div>

          <div className="campo">
            <label htmlFor="bio_en">Biografía (EN)</label>
            <textarea
              id="bio_en"
              rows={5}
              value={perfil.bio_en}
              onChange={(e) =>
                cambiar("bio_en", e.target.value)
              }
            />
          </div>

          <div className="campo">
            <label htmlFor="ubicacion">Ubicación</label>
            <input
              id="ubicacion"
              value={perfil.ubicacion}
              onChange={(e) =>
                cambiar("ubicacion", e.target.value)
              }
            />
          </div>

          <div className="campo">
            <label htmlFor="foto">URL de la foto</label>
            <input
              id="foto"
              value={perfil.foto}
              onChange={(e) =>
                cambiar("foto", e.target.value)
              }
            />
          </div>

          <h2>Contacto y redes sociales</h2>

          {(
            [
              ["email", "Correo electrónico"],
              ["github", "GitHub"],
              ["linkedin", "LinkedIn"],
              ["twitter", "X / Twitter"],
              ["sitio", "Sitio web"],
            ] as const
          ).map(([campo, titulo]) => (
            <div className="campo" key={campo}>
              <label htmlFor={campo}>{titulo}</label>
              <input
                id={campo}
                type={campo === "email" ? "email" : "text"}
                value={perfil[campo]}
                onChange={(e) =>
                  cambiar(campo, e.target.value)
                }
              />
            </div>
          ))}

          <label>
            <input
              type="checkbox"
              checked={perfil.disponible}
              onChange={(e) =>
                cambiar("disponible", e.target.checked)
              }
            />
            {" "}Disponible para trabajar
          </label>
        </fieldset>

        {error && (
          <p className="estado error" role="alert">
            {error}
          </p>
        )}

        {aviso && <p role="status">{aviso}</p>}

        <button
          type="submit"
          className="btn btn-primario"
          disabled={guardando}
        >
          {guardando ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>

      <EditorProyectos portfolioId={id} />
<EditorSecciones portfolioId={id} />
<EditorConfig portfolioId={id} />
    </main>
  );
}
