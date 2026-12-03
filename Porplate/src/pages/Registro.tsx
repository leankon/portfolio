
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";
import "../admin/admin.css";

export default function Registro() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();

  async function registrarse(e: FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const resultado = await authClient.signUp.email({
        name: nombre.trim(),
        email: email.trim(),
        password,
      });

      if (resultado.error) {
        setError(
          resultado.error.message ||
          "No se pudo crear la cuenta."
        );
        return;
      }

      navigate("/verificar", {
        state: { email: email.trim() },
      });
    } catch (err) {
      console.error("Error de registro:", err);
      setError("No se pudo completar el registro.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="login">
      <form className="login-caja" onSubmit={registrarse}>
        <h1>Creá tu cuenta</h1>

        <p className="tenue">
          Tu próximo portfolio empieza acá.
        </p>

        <div className="campo">
          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            autoComplete="name"
            required
          />
        </div>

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
            autoComplete="new-password"
            minLength={12}
            required
          />
        </div>

        {error && (
          <p className="estado error" role="alert">
            {error}
          </p>
        )}

        <button
          className="btn btn-primario"
          type="submit"
          disabled={cargando}
        >
          {cargando ? "Creando cuenta..." : "Crear cuenta"}
        </button>

        <Link to="/login" className="login-volver">
          ¿Ya tenés cuenta? Iniciá sesión
        </Link>
      </form>
    </main>
  );
}
