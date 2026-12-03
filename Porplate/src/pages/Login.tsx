
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";
import "../admin/admin.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();

  async function iniciarSesion(e: FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const resultado = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (resultado.error) {
        setError(
          resultado.error.message ||
          "No se pudo iniciar sesión."
        );
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch {
      setError("No se pudo iniciar sesión. Revisá tus datos.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="login">
      <form className="login-caja" onSubmit={iniciarSesion}>
        <h1>Iniciar sesión</h1>

        <p className="tenue">Bienvenido a Porplate.</p>

        <div className="campo">
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <p className="estado error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primario"
          disabled={cargando}
        >
          {cargando ? "Ingresando..." : "Iniciar sesión"}
        </button>

        <Link to="/registro" className="login-volver">
          ¿No tenés cuenta? Registrate
        </Link>

        <Link to="/verificar" className="login-volver">
          ¿Todavía no verificaste tu correo?
        </Link>
      </form>
    </main>
  );
}
