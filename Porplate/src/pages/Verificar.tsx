
import { useState, type FormEvent } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import "../admin/admin.css";

export default function Verificar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState<string>(
    location.state?.email ?? ""
  );

  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const authUrl = import.meta.env.VITE_NEON_AUTH_URL;

  async function verificar(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");
    setCargando(true);

    try {
      const respuesta = await fetch(
        `${authUrl.replace(/\/$/, "")}/email-otp/verify-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: email.trim(),
            otp: codigo.trim(),
          }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.message || "Código inválido o vencido.");
        return;
      }

      navigate("/login");
    } catch {
      setError("No se pudo verificar el correo.");
    } finally {
      setCargando(false);
    }
  }

  async function reenviarCodigo() {
    setError("");
    setMensaje("");

    if (!email.trim()) {
      setError("Ingresá tu correo electrónico.");
      return;
    }

    setReenviando(true);

    try {
      const respuesta = await fetch(
        `${authUrl.replace(/\/$/, "")}/email-otp/send-verification-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: email.trim(),
            type: "email-verification",
          }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.message || "No se pudo reenviar el código.");
        return;
      }

      setMensaje("Código solicitado. Revisá tu correo.");
    } catch {
      setError("No se pudo conectar con Neon.");
    } finally {
      setReenviando(false);
    }
  }

  return (
    <main className="login">
      <form className="login-caja" onSubmit={verificar}>
        <h1>Verificá tu correo</h1>

        <p className="tenue">
          Ingresá el código que recibiste por email.
        </p>

        <div className="campo">
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="codigo">Código de verificación</label>
          <input
            id="codigo"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
          />
        </div>

        {error && (
          <p className="estado error" role="alert">
            {error}
          </p>
        )}

        {mensaje && <p role="status">{mensaje}</p>}

        <button
          type="submit"
          className="btn btn-primario"
          disabled={cargando || reenviando}
        >
          {cargando ? "Verificando..." : "Verificar cuenta"}
        </button>

        <button
          type="button"
          className="btn btn-suave"
          onClick={reenviarCodigo}
          disabled={reenviando || cargando}
        >
          {reenviando ? "Enviando..." : "Reenviar código"}
        </button>

        <Link to="/login" className="login-volver">
          Volver al inicio de sesión
        </Link>
      </form>
    </main>
  );
}
