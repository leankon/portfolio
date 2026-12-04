
import { useCallback, useEffect, useState } from "react";

import {
  listarImagenesPortfolio,
  eliminarImagenPortfolio,
  type ImagenBiblioteca,
} from "../lib/portfolios";

import ImagenPrivada from "./ImagenPrivada";

const MAX_IMAGENES = 30;
const MAX_BYTES = 20 * 1024 * 1024;

type Filtro = "todas" | "en_uso" | "sin_uso";

function formatoTamano(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function BibliotecaImagenes({
  portfolioId,
}: {
  portfolioId: string;
}) {
  const [imagenes, setImagenes] =
    useState<ImagenBiblioteca[]>([]);

  const [cargando, setCargando] = useState(false);
  const [abierta, setAbierta] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [eliminando, setEliminando] =
    useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const datos = await listarImagenesPortfolio(
        portfolioId
      );

      setImagenes(datos);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "No se pudieron cargar las imágenes."
      );
    } finally {
      setCargando(false);
    }
  }, [portfolioId]);

  useEffect(() => {
    if (abierta) void cargar();
  }, [abierta, cargar]);

  async function eliminar(imagen: ImagenBiblioteca) {
    if (imagen.en_uso || eliminando || cargando) return;

    const confirmar = window.confirm(
      "¿Eliminar esta imagen definitivamente? No se puede deshacer."
    );

    if (!confirmar) return;

    setEliminando(imagen.id);
    setError("");
    setAviso("");

    try {
      await eliminarImagenPortfolio(
        portfolioId,
        imagen.id
      );

      setAviso("Imagen eliminada correctamente.");

      await cargar();
    } catch (e) {
      const mensaje =
        e instanceof Error
          ? e.message
          : "No se pudo eliminar la imagen.";

      await cargar();
      setError(mensaje);
    } finally {
      setEliminando(null);
    }
  }

  const bytesUsados = imagenes.reduce(
    (total, imagen) => total + imagen.tamano,
    0
  );

  const porcentaje = Math.min(
    100,
    (bytesUsados / MAX_BYTES) * 100
  );

  const enUso = imagenes.filter(
    (imagen) => imagen.en_uso
  ).length;

  const sinUso = imagenes.length - enUso;

  const visibles = imagenes.filter((imagen) => {
    if (filtro === "en_uso") return imagen.en_uso;
    if (filtro === "sin_uso") return !imagen.en_uso;

    return true;
  });

  return (
    <section
      aria-labelledby="titulo-biblioteca"
      style={{ margin: "50px 0" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2 id="titulo-biblioteca">
            Biblioteca de imágenes
          </h2>

          <p className="tenue">
            Administrá los archivos de tu portfolio.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-suave"
          disabled={!!eliminando}
          aria-expanded={abierta}
          onClick={() => setAbierta((v) => !v)}
        >
          {abierta
            ? "Cerrar biblioteca"
            : "Abrir biblioteca"}
        </button>
      </div>

      {abierta && (
        <div
          style={{
            display: "grid",
            gap: 20,
            marginTop: 24,
          }}
        >
          <div className="biblioteca-estadisticas">
            <div className="biblioteca-dato">
              <span className="tenue">
                Almacenamiento utilizado
              </span>

              <strong>
                {formatoTamano(bytesUsados)} / 20 MB
              </strong>

              <div
                className="biblioteca-barra"
                role="progressbar"
                aria-label="Almacenamiento utilizado"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(porcentaje)}
              >
                <div
                  style={{
                    width: `${porcentaje}%`,
                    background:
                      porcentaje >= 90
                        ? "#ef4444"
                        : "#6366f1",
                  }}
                />
              </div>

              <small className="tenue">
                {porcentaje.toFixed(1)}% utilizado
              </small>
            </div>

            <div className="biblioteca-dato">
              <span className="tenue">
                Archivos subidos
              </span>

              <strong>
                {imagenes.length} / {MAX_IMAGENES}
              </strong>

              <small className="tenue">
                {MAX_IMAGENES - imagenes.length} disponibles
              </small>
            </div>

            <div className="biblioteca-dato">
              <span className="tenue">Imágenes en uso</span>
              <strong>{enUso}</strong>

              <small className="tenue">
                Protegidas contra eliminación
              </small>
            </div>

            <div className="biblioteca-dato">
              <span className="tenue">Sin utilizar</span>
              <strong>{sinUso}</strong>

              <small className="tenue">
                Pueden eliminarse
              </small>
            </div>
          </div>

          <p className="ayuda">
            Guardá los cambios de tus formularios antes
            de eliminar imágenes de la biblioteca.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            {(
              [
                ["todas", "Todas"],
                ["en_uso", "En uso"],
                ["sin_uso", "Sin utilizar"],
              ] as const
            ).map(([valor, etiqueta]) => (
              <button
                key={valor}
                type="button"
                aria-pressed={filtro === valor}
                className={`btn btn-chico ${
                  filtro === valor
                    ? "btn-primario"
                    : "btn-suave"
                }`}
                onClick={() => setFiltro(valor)}
              >
                {etiqueta}
              </button>
            ))}

            <button
              type="button"
              className="btn btn-suave btn-chico"
              disabled={cargando || !!eliminando}
              onClick={() => void cargar()}
            >
              Actualizar
            </button>
          </div>

          {error && (
            <p className="estado error" role="alert">
              {error}
            </p>
          )}

          {aviso && (
            <p role="status">{aviso}</p>
          )}

          {cargando && (
            <p className="tenue">
              Cargando imágenes...
            </p>
          )}

          {!cargando && !error && visibles.length === 0 && (
            <p className="admin-vacio">
              No hay imágenes en esta categoría.
            </p>
          )}

          {!cargando && (
            <div className="biblioteca-grilla">
              {visibles.map((imagen) => (
                <article
                  key={imagen.id}
                  className="biblioteca-tarjeta"
                >
                  <div className="biblioteca-preview">
                    <ImagenPrivada
                      url={imagen.url}
                      portfolioId={portfolioId}
                      alt="Imagen de la biblioteca"
                    />
                  </div>

                  <div className="biblioteca-info">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <strong>
                        {formatoTamano(imagen.tamano)}
                      </strong>

                      <span
                        className={`biblioteca-estado ${
                          imagen.en_uso
                            ? "en-uso"
                            : "sin-uso"
                        }`}
                      >
                        {imagen.en_uso
                          ? "En uso"
                          : "Sin utilizar"}
                      </span>
                    </div>

                    <small className="tenue">
                      {imagen.mime
                        .replace("image/", "")
                        .toUpperCase()}
                      {" · "}
                      {new Date(
                        imagen.created_at
                      ).toLocaleDateString("es-AR")}
                    </small>

                    <button
                      type="button"
                      className="btn btn-suave btn-chico"
                      disabled={
                        imagen.en_uso ||
                        !!eliminando ||
                        cargando
                      }
                      onClick={() =>
                        void eliminar(imagen)
                      }
                    >
                      {imagen.en_uso
                        ? "Imagen protegida"
                        : eliminando === imagen.id
                          ? "Eliminando..."
                          : "Eliminar imagen"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
