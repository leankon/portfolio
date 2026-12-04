
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  crearElemento,
  editarElemento,
  eliminarElemento,
  listarSeccion,
  type ElementoSeccion,
  type SeccionNombre,
} from "../lib/portfolios";

import EditorImagen from "./EditorImagen";
import ImagenPrivada from "./ImagenPrivada";

export type CampoSeccion = {
  nombre: string;
  etiqueta: string;
  tipo: "texto" | "textarea" | "select" | "mes";
  opciones?: { valor: string; etiqueta: string }[];
  obligatorio?: boolean;
  completo?: boolean;
  max?: number;
  placeholder?: string;
  ayuda?: string;
};

export type ConfigSeccion = {
  nombre: SeccionNombre;
  titulo: string;
  singular: string;
  vacio: string;
  campos: CampoSeccion[];
  inicial: Record<string, string>;
  resumen: (
    e: ElementoSeccion
  ) => {
    titulo: string;
    detalle?: string;
  };
};

export default function EditorSeccion({
  portfolioId,
  config,
}: {
  portfolioId: string;
  config: ConfigSeccion;
}) {
  const {
    nombre,
    titulo,
    singular,
    vacio,
    campos,
    inicial,
    resumen,
  } = config;

  const [items, setItems] =
    useState<ElementoSeccion[] | null>(null);

  const [error, setError] = useState("");
  const [editando, setEditando] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<Record<string, string>>(inicial);

  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState("");
  const [mostrarImagen, setMostrarImagen] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setItems(await listarSeccion(portfolioId, nombre));
      setError("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "No se pudo cargar la lista."
      );
    }
  }, [portfolioId, nombre]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  function cambiar(campo: string, valor: string) {
    setForm((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  function abrir(item?: ElementoSeccion) {
    const valores: Record<string, string> = {
      ...inicial,
    };

    if (item) {
      for (const c of campos) {
        valores[c.nombre] = String(
          item[c.nombre] ?? ""
        );
      }
    }

    setForm(valores);
    setErrorForm("");
    setMostrarImagen(false);
    setEditando(item ? item.id : "nuevo");
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault();

    if (guardando || !editando || mostrarImagen) return;

    setGuardando(true);
    setErrorForm("");

    try {
      if (editando === "nuevo") {
        await crearElemento(
          portfolioId,
          nombre,
          form
        );
      } else {
        await editarElemento(
          portfolioId,
          nombre,
          editando,
          form
        );
      }

      setEditando(null);
      await cargar();
    } catch (e) {
      setErrorForm(
        e instanceof Error
          ? e.message
          : "No se pudo guardar."
      );
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(item: ElementoSeccion) {
    if (
      !window.confirm(
        `¿Eliminar "${resumen(item).titulo}"? No se puede deshacer.`
      )
    ) return;

    try {
      await eliminarElemento(
        portfolioId,
        nombre,
        item.id
      );

      await cargar();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "No se pudo eliminar."
      );
    }
  }

  const idTitulo = `titulo-${nombre}`;

  return (
    <section
      aria-labelledby={idTitulo}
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
        <h2 id={idTitulo}>{titulo}</h2>

        <button
          type="button"
          className="btn btn-primario btn-chico"
          onClick={() => abrir()}
        >
          Agregar {singular}
        </button>
      </div>

      {error && (
        <p className="estado error" role="alert">
          {error}
        </p>
      )}

      {items === null && !error && (
        <p className="tenue">Cargando…</p>
      )}

      {items?.length === 0 && (
        <p className="admin-vacio">{vacio}</p>
      )}

      {items && items.length > 0 && (
        <ul className="admin-lista">
          {items.map((item) => {
            const r = resumen(item);

            return (
              <li key={item.id} className="admin-fila">
                <div className="admin-fila-texto">
                  <strong>{r.titulo}</strong>

                  {r.detalle && (
                    <span className="tenue">
                      {r.detalle}
                    </span>
                  )}
                </div>

                <div className="admin-fila-acciones">
                  <button
                    type="button"
                    className="btn btn-suave btn-chico"
                    onClick={() => abrir(item)}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="btn btn-suave btn-chico"
                    onClick={() => void borrar(item)}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editando && (
        <div className="modal-fondo" role="presentation">
          <form
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${idTitulo}-form`}
            onSubmit={guardar}
          >
            <h3 id={`${idTitulo}-form`}>
              {editando === "nuevo"
                ? `Agregar ${singular}`
                : `Editar ${singular}`}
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
                {campos.map((c) => {
                  const id = `${nombre}-${c.nombre}`;

                  // Editor de imágenes exclusivo de certificados.
                  if (
                    nombre === "certificados" &&
                    c.nombre === "image"
                  ) {
                    return (
                      <div
                        key={c.nombre}
                        className="campo completo"
                      >
                        <h3>Imagen del certificado</h3>

                        <ImagenPrivada
                          url={form.image || ""}
                          portfolioId={portfolioId}
                          alt={form.title || "Certificado"}
                        />

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 10,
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

                        {!(form.image || "").startsWith(
                          "/api/portfolios/"
                        ) && (
                          <>
                            <label htmlFor={id}>
                              URL de la imagen (opcional)
                            </label>

                            <input
                              id={id}
                              value={form.image || ""}
                              placeholder="https://..."
                              onChange={(e) =>
                                cambiar(
                                  "image",
                                  e.target.value
                                )
                              }
                            />
                          </>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={c.nombre}
                      className={`campo${c.completo ? " completo" : ""}`}
                    >
                      <label htmlFor={id}>
                        {c.etiqueta}

                        {c.obligatorio && (
                          <span className="obligatorio">
                            {" "}*
                          </span>
                        )}
                      </label>

                      {c.tipo === "textarea" ? (
                        <textarea
                          id={id}
                          rows={3}
                          value={form[c.nombre]}
                          maxLength={c.max}
                          required={c.obligatorio}
                          onChange={(e) =>
                            cambiar(
                              c.nombre,
                              e.target.value
                            )
                          }
                        />
                      ) : c.tipo === "select" ? (
                        <select
                          id={id}
                          value={form[c.nombre]}
                          required={c.obligatorio}
                          onChange={(e) =>
                            cambiar(
                              c.nombre,
                              e.target.value
                            )
                          }
                        >
                          {c.opciones?.map((o) => (
                            <option
                              key={o.valor}
                              value={o.valor}
                            >
                              {o.etiqueta}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={id}
                          type={
                            c.tipo === "mes"
                              ? "month"
                              : "text"
                          }
                          value={form[c.nombre]}
                          maxLength={c.max}
                          required={c.obligatorio}
                          placeholder={c.placeholder}
                          onChange={(e) =>
                            cambiar(
                              c.nombre,
                              e.target.value
                            )
                          }
                        />
                      )}

                      {c.ayuda && (
                        <p className="ayuda">
                          {c.ayuda}
                        </p>
                      )}
                    </div>
                  );
                })}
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
