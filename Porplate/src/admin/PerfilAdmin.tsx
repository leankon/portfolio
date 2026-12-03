import { useState, type FormEvent } from "react";
import type { Perfil } from "../data/tipos";
import { useSitio } from "../ctx/sitio-ctx";
import { pedir } from "../lib/api";
import { useAdmin } from "./admin-ctx";
import { CampoForm, type CampoDef, type Valores } from "./campos";

const CAMPOS: CampoDef[] = [
  { nombre: "foto", etiqueta: "Foto de perfil", tipo: "imagen", completo: true, maxLado: 700, ayuda: "Si no subís ninguna, se usa tu avatar de GitHub (si cargaste tu link de GitHub) o tus iniciales." },
  { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true, max: 100 },
  { nombre: "ubicacion", etiqueta: "Ubicación", tipo: "texto", max: 100, placeholder: "Buenos Aires, Argentina" },
  { nombre: "rol_es", etiqueta: "Rol (español)", tipo: "texto", max: 120, placeholder: "Desarrollador full stack" },
  { nombre: "rol_en", etiqueta: "Rol (inglés)", tipo: "texto", max: 120, placeholder: "Full stack developer" },
  { nombre: "bio_es", etiqueta: "Biografía (español)", tipo: "textarea", completo: true, max: 2000 },
  { nombre: "bio_en", etiqueta: "Biografía (inglés)", tipo: "textarea", completo: true, max: 2000 },
  { nombre: "disponible", etiqueta: "Disponibilidad", tipo: "bool", placeholder: "Mostrar “Disponible para trabajar”", completo: true },
  { nombre: "email", etiqueta: "Email", tipo: "email", ayuda: "Es donde te llegan los mensajes del formulario de contacto, si configuraste CONTACT_TO." },
  { nombre: "github", etiqueta: "GitHub", tipo: "url", placeholder: "github.com/tu-usuario" },
  { nombre: "linkedin", etiqueta: "LinkedIn", tipo: "url", placeholder: "linkedin.com/in/tu-usuario" },
  { nombre: "twitter", etiqueta: "X / Twitter", tipo: "url", placeholder: "x.com/tu-usuario" },
  { nombre: "sitio", etiqueta: "Sitio web", tipo: "url" },
];

export default function PerfilAdmin() {
  const { sitio, recargar } = useSitio();
  const { avisar, mensajeDeError } = useAdmin();
  const [valores, setValores] = useState<Valores>(() => ({ ...(sitio?.perfil as Perfil) }));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (guardando) return;
    setGuardando(true);
    setError("");
    try {
      await pedir("/api/perfil", { method: "PUT", body: valores, admin: true });
      await recargar();
      avisar("Perfil guardado");
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="admin-seccion">
      <div className="admin-seccion-cab">
        <div>
          <h2>Perfil</h2>
          <p className="tenue">Tu presentación: es lo primero que se ve en la página.</p>
        </div>
      </div>
      <form className="admin-panel" onSubmit={guardar}>
        <div className="form-grilla">
          {CAMPOS.map((def) => (
            <CampoForm
              key={def.nombre}
              def={def}
              valores={valores}
              onChange={(nombre, valor) => setValores((v) => ({ ...v, [nombre]: valor }))}
            />
          ))}
        </div>
        {error && <p className="estado error">{error}</p>}
        <div className="modal-acciones">
          <button type="submit" className="btn btn-primario" disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar perfil"}
          </button>
        </div>
      </form>
    </section>
  );
}
