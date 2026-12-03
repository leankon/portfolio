
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";
import "../admin/admin.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [errorSalida, setErrorSalida] = useState("");
  const { data: session, isPending, error } =
    authClient.useSession();

  async function cerrarSesion() {
    setErrorSalida("");

    try {
      const resultado = await authClient.signOut();

      if (resultado.error) {
        setErrorSalida("No se pudo cerrar la sesión.");
        return;
      }

      navigate("/login", { replace: true });
    } catch {
      setErrorSalida("No se pudo cerrar la sesión.");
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
        >
          Cerrar sesión
        </button>
      </header>

      {errorSalida && <p role="alert">{errorSalida}</p>}

      <h1>Hola, {session.user.name}</h1>
      <p className="tenue">{session.user.email}</p>

      <section style={{ marginTop: "40px" }}>
        <h2>Mis portfolios</h2>

        <div
          style={{
            border: "1px solid #8884",
            borderRadius: "16px",
            padding: "40px",
            marginTop: "20px",
            textAlign: "center",
          }}
        >
          <h3>Creá tu primer portfolio</h3>

          <p className="tenue">
            Mostrale al mundo quién sos y qué hacés.
          </p>

          <button
            className="btn btn-primario"
            style={{ marginTop: "20px" }}
            disabled
          >
            + Crear portfolio
          </button>
        </div>
      </section>
    </main>
  );
}
