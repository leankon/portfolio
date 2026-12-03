import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { imgUrl, pedir } from "../lib/api";
import { IBasura, IFlechaAbajo, IFlechaArriba, ILapiz, IMas } from "../components/Iconos";
import { useSitio } from "../ctx/sitio-ctx";
import { useAdmin } from "./admin-ctx";
import { CampoForm, type CampoDef, type Valores } from "./campos";

export type RecursoId = "skills" | "idiomas" | "proyectos" | "experiencia" | "certificados";

type Fila = { id: number };

type Props<T extends Fila> = {
  recurso: RecursoId;
  singular: string; // "proyecto"
  titulo: string; // "Proyectos"
  descripcion?: string;
  items: T[];
  campos: CampoDef[];
  valoresIniciales: Valores;
  resumen: (item: T) => { titulo: string; detalle?: string; imagen?: string };
  // Contenido extra arriba del formulario (por ejemplo, el autocompletado desde GitHub).
  extra?: (valores: Valores, cambiar: (nombre: string, valor: unknown) => void) => ReactNode;
};

type Edicion = { id: number | null; valores: Valores };

// Pantalla genérica para listar, ordenar, crear, editar y borrar los elementos de una sección.
export default function Listado<T extends Fila>({
  recurso,
  singular,
  titulo,
  descripcion,
  items,
  campos,
  valoresIniciales,
  resumen,
  extra,
}: Props<T>) {
  const { recargar } = useSitio();
  const { avisar, mensajeDeError } = useAdmin();
  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  // Escape cierra el formulario.
  useEffect(() => {
    if (!edicion) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEdicion(null);
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [edicion]);

  function abrirNuevo() {
    setError("");
    setEdicion({ id: null, valores: { ...valoresIniciales } });
  }

  function abrirEdicion(item: T) {
    setError("");
    const valores: Valores = { ...valoresIniciales };
    for (const clave of Object.keys(valoresIniciales)) {
      valores[clave] = (item as unknown as Valores)[clave] ?? valoresIniciales[clave];
    }
    setEdicion({ id: item.id, valores });
  }

  function cambiar(nombre: string, valor: unknown) {
    setEdicion((actual) => (actual ? { ...actual, valores: { ...actual.valores, [nombre]: valor } } : actual));
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (!edicion || guardando) return;
    setGuardando(true);
    setError("");
    try {
      if (edicion.id === null) {
        await pedir(`/api/${recurso}`, { method: "POST", body: edicion.valores, admin: true });
      } else {
        await pedir(`/api/${recurso}/${edicion.id}`, { method: "PUT", body: edicion.valores, admin: true });
      }
      await recargar();
      setEdicion(null);
      avisar("Guardado");
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(item: T) {
    const { titulo: nombre } = resumen(item);
    if (!window.confirm(`¿Borrar "${nombre}"? No se puede deshacer.`)) return;
    try {
      await pedir(`/api/${recurso}/${item.id}`, { method: "DELETE", admin: true });
      await recargar();
      avisar("Borrado");
    } catch (e) {
      avisar(mensajeDeError(e), "error");
    }
  }

  async function mover(indice: number, hacia: -1 | 1) {
    const ids = items.map((i) => i.id);
    const destino = indice + hacia;
    if (destino < 0 || destino >= ids.length) return;
    [ids[indice], ids[destino]] = [ids[destino], ids[indice]];
    try {
      await pedir(`/api/${recurso}/orden`, { method: "PUT", body: { ids }, admin: true });
      await recargar();
    } catch (e) {
      avisar(mensajeDeError(e), "error");
    }
  }

  return (
    <section className="admin-seccion">
      <div className="admin-seccion-cab">
        <div>
          <h2>{titulo}</h2>
          {descripcion && <p className="tenue">{descripcion}</p>}
        </div>
        <button type="button" className="btn btn-primario" onClick={abrirNuevo}>
          <IMas size={18} />
          Agregar {singular}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="admin-vacio">Todavía no hay nada acá. Tocá “Agregar {singular}” para empezar.</p>
      ) : (
        <ul className="admin-lista">
          {items.map((item, i) => {
            const r = resumen(item);
            return (
              <li key={item.id} className="admin-fila">
                {r.imagen !== undefined && (
                  <div className="admin-mini">{r.imagen ? <img src={imgUrl(r.imagen)} alt="" /> : <span aria-hidden="true">{r.titulo.charAt(0)}</span>}</div>
                )}
                <div className="admin-fila-texto">
                  <strong>{r.titulo}</strong>
                  {r.detalle && <span className="tenue">{r.detalle}</span>}
                </div>
                <div className="admin-fila-acciones">
                  <button type="button" className="icon-btn" onClick={() => void mover(i, -1)} disabled={i === 0} aria-label="Subir" title="Subir">
                    <IFlechaArriba size={16} />
                  </button>
                  <button type="button" className="icon-btn" onClick={() => void mover(i, 1)} disabled={i === items.length - 1} aria-label="Bajar" title="Bajar">
                    <IFlechaAbajo size={16} />
                  </button>
                  <button type="button" className="icon-btn" onClick={() => abrirEdicion(item)} aria-label="Editar" title="Editar">
                    <ILapiz size={16} />
                  </button>
                  <button type="button" className="icon-btn peligro" onClick={() => void borrar(item)} aria-label="Borrar" title="Borrar">
                    <IBasura size={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {edicion && (
        <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && setEdicion(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={edicion.id === null ? `Agregar ${singular}` : `Editar ${singular}`}>
            <h3>{edicion.id === null ? `Agregar ${singular}` : `Editar ${singular}`}</h3>
            <form onSubmit={guardar}>
              {extra?.(edicion.valores, cambiar)}
              <div className="form-grilla">
                {campos.map((c) => (
                  <CampoForm key={c.nombre} def={c} valores={edicion.valores} onChange={cambiar} />
                ))}
              </div>
              {error && <p className="estado error">{error}</p>}
              <div className="modal-acciones">
                <button type="button" className="btn btn-suave" onClick={() => setEdicion(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primario" disabled={guardando}>
                  {guardando ? "Guardando…" : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
