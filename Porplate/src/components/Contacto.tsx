import { useState, type FormEvent } from "react";
import type { Perfil } from "../data/tipos";
import { useIdioma } from "../ctx/idioma-ctx";
import { ApiError, pedir } from "../lib/api";
import { ICopiar, IMail, ITilde } from "./Iconos";
import Reveal from "./Reveal";
import Seccion from "./Seccion";

const CODIGOS = [
  "invalid_name",
  "invalid_email",
  "invalid_message",
  "not_configured",
  "rate_limited",
  "send_failed",
  "network",
] as const;
type Codigo = (typeof CODIGOS)[number];

const esCodigo = (c: string): c is Codigo => (CODIGOS as readonly string[]).includes(c);

export default function Contacto({ perfil }: { perfil: Perfil }) {
  const { t } = useIdioma();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [trampa, setTrampa] = useState(""); // campo escondido: solo los bots lo completan
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<Codigo | "error" | null>(null);
  const [copiado, setCopiado] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    setEnviado(false);

    // Revisión rápida antes de molestar al servidor (el servidor vuelve a revisar todo).
    if (nombre.trim() === "") return setError("invalid_name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("invalid_email");
    if (mensaje.trim().length < 10) return setError("invalid_message");

    setError(null);
    setEnviando(true);
    try {
      await pedir("/api/contacto", {
        method: "POST",
        body: { nombre, email, mensaje, website: trampa },
      });
      setEnviado(true);
      setNombre("");
      setEmail("");
      setMensaje("");
    } catch (e) {
      const codigo = e instanceof ApiError ? e.message : "error";
      setError(esCodigo(codigo) ? codigo : "error");
    } finally {
      setEnviando(false);
    }
  }

  async function copiarEmail() {
    try {
      await navigator.clipboard.writeText(perfil.email);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* el navegador no dejó copiar: el email igual está a la vista */
    }
  }

  return (
    <Seccion id="contacto" eyebrow={t("cont.eyebrow")} titulo={t("cont.titulo")}>
      <div className="contacto-grid">
        <Reveal className="contacto-info">
          <p>{t("cont.intro")}</p>
          {perfil.email && (
            <div className="email-copia">
              <a href={`mailto:${perfil.email}`}>
                <IMail size={18} />
                {perfil.email}
              </a>
              <button type="button" className="icon-btn" onClick={copiarEmail} title={t("cont.copiar")} aria-label={t("cont.copiar")}>
                {copiado ? <ITilde size={18} /> : <ICopiar size={18} />}
              </button>
              {copiado && <span className="tenue" role="status">{t("cont.copiado")}</span>}
            </div>
          )}
        </Reveal>

        <Reveal retraso={100}>
          <form className="form" onSubmit={enviar} noValidate>
            <div className="campo">
              <label htmlFor="c-nombre">{t("cont.nombre")}</label>
              <input
                id="c-nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="c-email">{t("cont.email")}</label>
              <input
                id="c-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                maxLength={200}
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="c-mensaje">{t("cont.mensaje")}</label>
              <textarea
                id="c-mensaje"
                rows={5}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                maxLength={3000}
                required
              />
            </div>

            {/* Campo trampa: está fuera de la pantalla y no recibe foco. */}
            <div className="trampa" aria-hidden="true">
              <label htmlFor="c-web">Website</label>
              <input
                id="c-web"
                tabIndex={-1}
                autoComplete="off"
                value={trampa}
                onChange={(e) => setTrampa(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primario" disabled={enviando}>
              {enviando ? t("cont.enviando") : t("cont.enviar")}
            </button>

            <div aria-live="polite">
              {enviado && <p className="estado ok">{t("cont.ok")}</p>}
              {error && <p className="estado error">{t(`cont.err.${error}`)}</p>}
            </div>
          </form>
        </Reveal>
      </div>
    </Seccion>
  );
}
