
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  crearProyecto,
  editarProyecto,
  eliminarProyecto,
  listarProyectos,
  type DatosProyecto,
  type Proyecto,
} from "../lib/portfolios";

import EditorImagen from "./EditorImagen";
import ImagenPrivada from "./ImagenPrivada";

const VACIO: DatosProyecto = {
  title_es: "",
  title_en: "",
  description_es: "",
  description_en: "",
  image: "",
  repo: "",
  demo: "",
  tecnologias: [],
  destacado: false,
};

type Formulario = Omit<DatosProyecto, "tecnologias"> & {
  tecnologias: string;
};

const aFormulario = (p: DatosProyecto): Formulario => ({
  ...p,
  tecnologias: p.tecnologias.join(", "),
});

const aDatos = (f: Formulario): DatosProyecto => ({
  ...f,
  tecnologias: f.tecnologias
    .split(",")
    .map((t) => t.trim())
    .filter(
      (t, i, todas) =>
        t &&
        todas.findIndex(
          (o) => o.toLowerCase() === t.toLowerCase()
        ) === i
    )
    .slice(0, 20),
});

export default function EditorProyectos({
  portfolioId,
}: {
  portfolioId: string;
}) {
  const [proyectos, setProyectos] =
    useState<Proyecto[] | null>(null);

  const [error, setError] = useState("");
  const [editando, setEditando] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<Formulario>(aFormulario(VACIO));

  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState("");
  const [mostrarImagen, setMostrarImagen] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setProyectos(await listarProyectos(portfolioId));
      setError("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "No se pudieron cargar los proyectos."
      );
    }
  }, [portfolioId]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  function abrirNuevo() {
    setForm(aFormulario(VACIO));
    setErrorForm("");
    setMostrarImagen(false);
    setEditando("nuevo");
  }

  function abrirEdicion(p: Proyecto) {
    setForm(aFormulario(p));
    setErrorForm("");
    setMostrarImagen(false);
    setEditando(p.id);
  }

  const cambiar = <K extends keyof Formulario>(
    campo: K,
    valor: Formulario[K]
  ) =>
    setForm((f) => ({
      ...f,
      [campo]: valor,
    }));

  async function guardar(evento: FormEvent) {
    evento.preventDefault();

    if (guardando || !editando || mostrarImagen) return;

    setGuardando(true);
    setErrorForm("");

    try {
      if (editando === "nuevo") {
        await crearProyecto(portfolioId, aDatos(form));
      } else {
        await editarProyecto(
          portfolioId,
          editando,
          aDatos(form)
        );
      }

      setEditando(null);
      await cargar();
    } catch (e) {
      setErrorForm(
        e instanceof Error
          ? e.message
          : "No se pudo guardar el proyecto."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(p: Proyecto) {
    if (
      !window.confirm(
        `¿Eliminar "${p.title_es}"? No se puede deshacer.`
      )
    ) return;

    try {
      await eliminarProyecto(portfolioId, p.id);
      await cargar();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "No se pudo eliminar el proyecto."
      );
    }
  }

  return (
    <section
      aria-labelledby="titulo-proyectos"
      style={{ margin: "50px 0" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <h2 id="titulo-proyectos">Proyectos</h2>

        <button
          type="button"
          className="btn btn-primario btn-chico"
          onClick={abrirNuevo}
        >
          Agregar proyecto
        </button>
      </div>

      {error && (
        <p className="estado error" role="alert">
          {error}
        </p>
      )}

      {proyectos === null && !error && (
        <p className="tenue">Cargando proyectos…</p>
      )}

      {proyectos?.length === 0 && (
        <p className="admin-vacio">
          Todavía no cargaste proyectos.
        </p>
      )}

      {proyectos && proyectos.length > 0 && (
        <ul className="admin-lista">
          {proyectos.map((p) => (
            <li key={p.id} className="admin-fila">
              <div className="admin-fila-texto">
                <strong>
                  {p.destacado ? "★ " : ""}
                  {p.title_es}
                </strong>

                {p.tecnologias.length > 0 && (
                  <span className="tenue">
                    {p.tecnologias.join(" · ")}
                  </span>
                )}
              </div>

              <div className="admin-fila-acciones">
                <button
                  type="button"
                  className="btn btn-suave btn-chico"
                  onClick={() => abrirEdicion(p)}
                >
                  Editar
                </button>

                <button
                  type="button"
                  className="btn btn-suave btn-chico"
                  onClick={() => void borrar(p)}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editando && (
        <div className="modal-fondo" role="presentation">
          <form
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-form-proyecto"
            onSubmit={guardar}
          >
            <h3 id="titulo-form-proyecto">
              {editando === "nuevo"
                ? "Nuevo proyecto"
                : "Editar proyecto"}
            </h3>

            <fieldset
              disabled={guardando}
              style={{
                border: 0,
                padding: 0,
                margin: 0,
                minWidth: 0,
              }}
            >
              <div className="form-grilla">
                <div className="campo">
                  <label htmlFor="p-title-es">
                    Título (español)
                    <span className="obligatorio"> *</span>
                  </label>

                  <input
                    id="p-title-es"
                    value={form.title_es}
                    maxLength={120}
                    required
                    onChange={(e) =>
                      cambiar("title_es", e.target.value)
                    }
                  />
                </div>

                <div className="campo">
                  <label htmlFor="p-title-en">
                    Título (inglés)
                  </label>

                  <input
                    id="p-title-en"
                    value={form.title_en}
                    maxLength={120}
                    onChange={(e) =>
                      cambiar("title_en", e.target.value)
                    }
                  />
                </div>

                <div className="campo completo">
                  <label htmlFor="p-desc-es">
                    Descripción (español)
                  </label>

                  <textarea
                    id="p-desc-es"
                    rows={3}
                    value={form.description_es}
                    maxLength={1200}
                    onChange={(e) =>
                      cambiar("description_es", e.target.value)
                    }
                  />
                </div>

                <div className="campo completo">
                  <label htmlFor="p-desc-en">
                    Descripción (inglés)
                  </label>

                  <textarea
                    id="p-desc-en"
                    rows={3}
                    value={form.description_en}
                    maxLength={1200}
                    onChange={(e) =>
                      cambiar("description_en", e.target.value)
                    }
                  />
                </div>

                {/* IMAGEN DEL PROYECTO */}

                <div className="campo completo">
                  <h3>Imagen del proyecto</h3>

                  <ImagenPrivada
                    url={form.image}
                    portfolioId={portfolioId}
                    alt={form.title_es || "Imagen del proyecto"}
                  />

                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      flexWrap: "wrap",
                      margin: "10px 0",
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-suave"
                      onClick={() =>
                        setMostrarImagen((v) => !v)
                      }
                    >
                      {mostrarImagen
                        ? "Cerrar editor"
                        : form.image
                          ? "Cambiar imagen"
                          : "Subir imagen"}
                    </button>

                    {form.image && (
                      <button
                        type="button"
                        className="btn btn-suave"
                        onClick={() => {
                          cambiar("image", "");
                          setMostrarImagen(false);
                        }}
                      >
                        Quitar imagen
                      </button>
                    )}
                  </div>

                  {mostrarImagen && (
                    <EditorImagen
                      portfolioId={portfolioId}
                      formato="horizontal"
                      onGuardar={(url) => {
                        cambiar("image", url);
                        setMostrarImagen(false);
                      }}
                    />
                  )}

                  {!form.image.startsWith("/api/portfolios/") && (
                    <>
                      <label htmlFor="p-image">
                        URL de la imagen (opcional)
                      </label>

                      <input
                        id="p-image"
                        value={form.image}
                        placeholder="https://..."
                        onChange={(e) =>
                          cambiar("image", e.target.value)
                        }
                      />
                    </>
                  )}
                </div>

                <div className="campo">
                  <label htmlFor="p-repo">Link del código</label>

                  <input
                    id="p-repo"
                    value={form.repo}
                    placeholder="github.com/usuario/repo"
                    onChange={(e) =>
                      cambiar("repo", e.target.value)
                    }
                  />
                </div>

                <div className="campo">
                  <label htmlFor="p-demo">Link de la demo</label>

                  <input
                    id="p-demo"
                    value={form.demo}
                    placeholder="mi-proyecto.vercel.app"
                    onChange={(e) =>
                      cambiar("demo", e.target.value)
                    }
                  />
                </div>

                <div className="campo completo">
                  <label htmlFor="p-tec">Tecnologías</label>

                  <input
                    id="p-tec"
                    value={form.tecnologias}
                    placeholder="React, Node, PostgreSQL"
                    onChange={(e) =>
                      cambiar("tecnologias", e.target.value)
                    }
                  />

                  <p className="ayuda">
                    Separadas por comas.
                  </p>
                </div>

                <label className="interruptor completo">
                  <input
                    type="checkbox"
                    checked={form.destacado}
                    onChange={(e) =>
                      cambiar("destacado", e.target.checked)
                    }
                  />

                  <span>Destacado</span>
                </label>
              </div>
            </fieldset>

            {errorForm && (
              <p className="estado error" role="alert">
                {errorForm}
              </p>
            )}

            <div className="modal-acciones">
              <button
                type="button"
                className="btn btn-suave"
                onClick={() => setEditando(null)}
                disabled={guardando || mostrarImagen}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="btn btn-primario"
                disabled={guardando || mostrarImagen}
              >
                {guardando ? "Guardando…" : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
