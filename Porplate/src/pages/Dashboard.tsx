
import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";
import {
  crearPortfolio,
  listarPortfolios,
  cambiarPublicacion,
  type Portfolio,
} from "../lib/portfolios";
import "../admin/admin.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const { data: session, isPending, error } =
    authClient.useSession();

  const usuarioId = session?.user?.id;

  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [slug, setSlug] = useState("");
  const [aviso, setAviso] = useState("");
  const [errorMensaje, setErrorMensaje] = useState("");
  const [creando, setCreando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState<string | null>(null);

  useEffect(() => {
    if (!usuarioId) {
      setPortfolios([]);
      return;
    }

    let activo = true;

    setCargando(true);
    setPortfolios([]);
    setErrorMensaje("");

    listarPortfolios()
      .then((datos) => {
        if (activo) setPortfolios(datos);
      })
      .catch((err) => {
        if (activo) setErrorMensaje(err.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [usuarioId]);

  async function nuevoPortfolio(e: FormEvent) {
    e.preventDefault();
    setErrorMensaje("");
    setAviso("");
    setCreando(true);

    try {
      const nuevo = await crearPortfolio(slug);

      setPortfolios((anteriores) => [nuevo, ...anteriores]);
      setMostrarFormulario(false);
      setSlug("");
      setAviso("Portfolio creado correctamente.");
    } catch (err) {
      setErrorMensaje(
        err instanceof Error
          ? err.message
          : "No se pudo crear el portfolio."
      );
    } finally {
      setCreando(false);
    }
  }

  function enlacePublico(portfolio: Portfolio) {
    return `${window.location.origin}/${portfolio.slug}`;
  }

  async function alternarPublicacion(portfolio: Portfolio) {
    setErrorMensaje("");
    setAviso("");

    const nuevoEstado = !portfolio.publicado;

    if (nuevoEstado) {
      const confirmado = window.confirm(
        "Tu portfolio y sus secciones visibles serán públicos. " +
        "Los datos de contacto también serán públicos si esa sección está habilitada. " +
        "¿Querés continuar?"
      );

      if (!confirmado) return;
    }

    setProcesando(portfolio.id);

    try {
      const actualizado = await cambiarPublicacion(
        portfolio.id,
        nuevoEstado
      );

      setPortfolios((anteriores) =>
        anteriores.map((p) =>
          p.id === actualizado.id ? actualizado : p
        )
      );

      setAviso(
        nuevoEstado
          ? "Portfolio publicado correctamente."
          : "Portfolio despublicado correctamente."
      );
    } catch (err) {
      setErrorMensaje(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar la publicación."
      );
    } finally {
      setProcesando(null);
    }
  }

  async function copiarEnlace(portfolio: Portfolio) {
    setErrorMensaje("");
    setAviso("");

    try {
      await navigator.clipboard.writeText(
        enlacePublico(portfolio)
      );

      setAviso("Enlace copiado correctamente.");
    } catch {
      setErrorMensaje("No se pudo copiar el enlace.");
    }
  }

  async function cerrarSesion() {
    try {
      const resultado = await authClient.signOut();

      if (resultado.error) {
        throw new Error("No se pudo cerrar la sesión.");
      }

      setPortfolios([]);
      navigate("/login", { replace: true });
    } catch {
      setErrorMensaje("No se pudo cerrar la sesión.");
    }
  }

  if (isPending) {
    return <main className="login">Cargando...</main>;
  }

  if (error) {
    return (
      <main className="login">
        No se pudo comprobar la sesión.
      </main>
    );
  }

  if (!session?.user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="contenedor">
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "30px 0",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <h2>Porplate.</h2>

        <button
          className="btn btn-suave"
          onClick={cerrarSesion}
          disabled={creando || procesando !== null}
        >
          Cerrar sesión
        </button>
      </header>

      <h1>Hola, {session.user.name}</h1>
      <p className="tenue">{session.user.email}</p>

      <section style={{ marginTop: "40px" }}>
        <h2>Mis portfolios</h2>

        {errorMensaje && (
          <p className="estado error" role="alert">
            {errorMensaje}
          </p>
        )}

        {aviso && <p role="status">{aviso}</p>}

        <button
          className="btn btn-primario"
          style={{ margin: "20px 0" }}
          onClick={() => setMostrarFormulario(true)}
          disabled={creando}
        >
          + Crear portfolio
        </button>

        {mostrarFormulario && (
          <form
            className="login-caja"
            onSubmit={nuevoPortfolio}
          >
            <h3>Nuevo portfolio</h3>

            <div className="campo">
              <label htmlFor="slug">
                Nombre de la URL
              </label>

              <input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="mi-portfolio"
                minLength={3}
                maxLength={40}
                pattern="[a-z0-9][a-z0-9\-]{1,38}[a-z0-9]"
                required
              />

              <p className="tenue">
                Usá letras minúsculas, números y guiones.
              </p>
            </div>

            <button
              className="btn btn-primario"
              type="submit"
              disabled={creando}
            >
              {creando ? "Creando..." : "Crear portfolio"}
            </button>

            <button
              className="btn btn-suave"
              type="button"
              disabled={creando}
              onClick={() => setMostrarFormulario(false)}
            >
              Cancelar
            </button>
          </form>
        )}

        {cargando ? (
          <p>Cargando portfolios...</p>
        ) : portfolios.length === 0 ? (
          <p className="tenue">
            Todavía no tenés portfolios.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(280px, 100%), 1fr))",
              gap: "20px",
              marginTop: "20px",
            }}
          >
            {portfolios.map((portfolio) => (
              <article
                key={portfolio.id}
                style={{
                  border: "1px solid #8884",
                  borderRadius: "16px",
                  padding: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <h3>{portfolio.slug}</h3>

                  <span
                    style={{
                      padding: "5px 12px",
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                      background: portfolio.publicado
                        ? "#16a34a20"
                        : "#8882",
                      color: portfolio.publicado
                        ? "#22c55e"
                        : "inherit",
                    }}
                  >
                    {portfolio.publicado
                      ? "Publicado"
                      : "Borrador"}
                  </span>
                </div>

                <p
                  className="tenue"
                  style={{
                    marginTop: 12,
                    overflowWrap: "anywhere",
                  }}
                >
                  {enlacePublico(portfolio)}
                </p>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    marginTop: 20,
                  }}
                >
                  <button
                    className="btn btn-suave"
                    onClick={() =>
                      navigate(`/editor/${portfolio.id}`)
                    }
                  >
                    Editar portfolio
                  </button>

                  <button
                    className={
                      portfolio.publicado
                        ? "btn btn-suave"
                        : "btn btn-primario"
                    }
                    disabled={procesando !== null}
                    onClick={() =>
                      alternarPublicacion(portfolio)
                    }
                  >
                    {procesando === portfolio.id
                      ? "Procesando..."
                      : portfolio.publicado
                        ? "Despublicar"
                        : "Publicar"}
                  </button>

                  {portfolio.publicado && (
                    <>
                      <button
                        className="btn btn-suave"
                        onClick={() => copiarEnlace(portfolio)}
                      >
                        Copiar enlace
                      </button>

                      <a
                        className="btn btn-suave"
                        href={enlacePublico(portfolio)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Ver portfolio
                      </a>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
