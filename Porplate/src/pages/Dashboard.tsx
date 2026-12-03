
import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";
import {
  crearPortfolio,
  listarPortfolios,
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
        }}
      >
        <h2>Porplate.</h2>

        <button
          className="btn btn-suave"
          onClick={cerrarSesion}
          disabled={creando}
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
              <label htmlFor="slug">Nombre de la URL</label>

              <input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="mi-portfolio"
                minLength={3}
                maxLength={40}
                pattern="[a-z0-9][a-z0-9-]{1,38}[a-z0-9]"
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
                "repeat(auto-fit, minmax(240px, 1fr))",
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
                <h3>{portfolio.slug}</h3>

                <p className="tenue">
                  {portfolio.publicado
                    ? "Publicado"
                    : "Borrador"}
                </p>

                <button
  className="btn btn-suave"
  style={{ marginTop: "15px" }}
  onClick={() => navigate(`/editor/${portfolio.id}`)}
>
  Editar portfolio
</button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
