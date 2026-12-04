
import { useEffect, useRef, useState } from "react";
import { subirImagenPortfolio } from "../lib/portfolios";

type Props = {
  portfolioId: string;
  formato?: "cuadrado" | "horizontal";
  onGuardar: (url: string) => void;
};

export default function EditorImagen({
  portfolioId,
  formato = "cuadrado",
  onGuardar,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [imagen, setImagen] =
    useState<HTMLImageElement | null>(null);

  const [zoom, setZoom] = useState(1);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const [rotacion, setRotacion] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const ancho = formato === "cuadrado" ? 800 : 1200;
  const alto = formato === "cuadrado" ? 800 : 675;

  function restablecer() {
    setZoom(1);
    setPosX(0);
    setPosY(0);
    setRotacion(0);
  }

  async function cargarArchivo(archivo?: File) {
    if (!archivo) return;

    setError("");
    setAviso("");

    if (
      !["image/jpeg", "image/png", "image/webp"]
        .includes(archivo.type)
    ) {
      setError("Seleccioná una imagen JPG, PNG o WebP.");
      return;
    }

    if (archivo.size > 15 * 1024 * 1024) {
      setError("La imagen original no puede superar 15 MB.");
      return;
    }

    const url = URL.createObjectURL(archivo);

    try {
      const nuevaImagen = new Image();
      nuevaImagen.src = url;

      await nuevaImagen.decode();

      if (
        nuevaImagen.naturalWidth *
        nuevaImagen.naturalHeight > 40000000
      ) {
        throw new Error("La resolución es demasiado alta.");
      }

      setImagen(nuevaImagen);
      restablecer();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo abrir la imagen."
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !imagen) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    canvas.width = ancho;
    canvas.height = alto;

    const vertical = rotacion % 180 !== 0;

    const iw = vertical
      ? imagen.naturalHeight
      : imagen.naturalWidth;

    const ih = vertical
      ? imagen.naturalWidth
      : imagen.naturalHeight;

    const escala =
      Math.max(ancho / iw, alto / ih) * zoom;

    const margenX = Math.max(
      0,
      (iw * escala - ancho) / 2
    );

    const margenY = Math.max(
      0,
      (ih * escala - alto) / 2
    );

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, ancho, alto);

    ctx.save();

    ctx.translate(
      ancho / 2 + (posX / 100) * margenX,
      alto / 2 + (posY / 100) * margenY
    );

    ctx.rotate((rotacion * Math.PI) / 180);
    ctx.scale(escala, escala);

    ctx.drawImage(
      imagen,
      -imagen.naturalWidth / 2,
      -imagen.naturalHeight / 2
    );

    ctx.restore();
  }, [imagen, zoom, posX, posY, rotacion, ancho, alto]);

  async function guardarImagen() {
    const canvas = canvasRef.current;

    if (!canvas || !imagen || guardando) return;

    setGuardando(true);
    setError("");
    setAviso("");

    try {
      let archivo: Blob | null = null;

      for (const calidad of [0.9, 0.75, 0.55, 0.35]) {
        archivo = await new Promise<Blob | null>(
          (resolve) => {
            canvas.toBlob(
              resolve,
              "image/webp",
              calidad
            );
          }
        );

        if (
          archivo &&
          archivo.size <= 2 * 1024 * 1024
        ) {
          break;
        }
      }

      if (!archivo || archivo.size > 2 * 1024 * 1024) {
        throw new Error(
          "No se pudo comprimir la imagen."
        );
      }

      const resultado = await subirImagenPortfolio(
        portfolioId,
        archivo
      );

      onGuardar(resultado.url);

      setAviso("Imagen subida correctamente.");
      setImagen(null);
      restablecer();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la imagen."
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section style={{ margin: "20px 0" }}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: "none" }}
        onChange={(e) => {
          void cargarArchivo(e.target.files?.[0]);
          e.target.value = "";
        }}
        disabled={guardando}
      />

      {!imagen ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!guardando) setArrastrando(true);
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastrando(false);

            if (!guardando) {
              void cargarArchivo(
                e.dataTransfer.files[0]
              );
            }
          }}
          style={{
            border: arrastrando
              ? "2px dashed #5145E5"
              : "2px dashed #8886",
            borderRadius: 14,
            padding: 28,
            textAlign: "center",
            background: arrastrando
              ? "#5145E515"
              : "transparent",
          }}
        >
          <h3>Subir imagen</h3>

          <p className="tenue">
            Arrastrá una imagen hasta acá.
          </p>

          <button
            type="button"
            className="btn btn-suave"
            onClick={() => inputRef.current?.click()}
            disabled={guardando}
          >
            Seleccionar archivo
          </button>

          <p className="tenue">
            JPG, PNG o WebP
          </p>
        </div>
      ) : (
        <fieldset
          disabled={guardando}
          style={{
            border: "1px solid #8884",
            borderRadius: 14,
            padding: 20,
            minWidth: 0,
          }}
        >
          <h3>Editar imagen</h3>

          <canvas
            ref={canvasRef}
            style={{
              display: "block",
              width: "100%",
              maxWidth: 440,
              height: "auto",
              borderRadius: 10,
              margin: "15px auto",
            }}
          />

          <label style={{ display: "block", marginTop: 15 }}>
            Zoom: {Math.round(zoom * 100)}%

            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) =>
                setZoom(Number(e.target.value))
              }
              style={{ width: "100%" }}
            />
          </label>

          <label style={{ display: "block", marginTop: 15 }}>
            Posición horizontal

            <input
              type="range"
              min={-100}
              max={100}
              value={posX}
              onChange={(e) =>
                setPosX(Number(e.target.value))
              }
              style={{ width: "100%" }}
            />
          </label>

          <label style={{ display: "block", marginTop: 15 }}>
            Posición vertical

            <input
              type="range"
              min={-100}
              max={100}
              value={posY}
              onChange={(e) =>
                setPosY(Number(e.target.value))
              }
              style={{ width: "100%" }}
            />
          </label>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 20,
            }}
          >
            <button
              type="button"
              className="btn btn-suave"
              onClick={() =>
                setRotacion((r) => (r + 90) % 360)
              }
            >
              Girar 90°
            </button>

            <button
              type="button"
              className="btn btn-suave"
              onClick={restablecer}
            >
              Restablecer
            </button>

            <button
              type="button"
              className="btn btn-suave"
              onClick={() => {
                setImagen(null);
                restablecer();
              }}
            >
              Cancelar
            </button>

            <button
              type="button"
              className="btn btn-primario"
              onClick={guardarImagen}
            >
              {guardando
                ? "Subiendo..."
                : "Guardar imagen"}
            </button>
          </div>
        </fieldset>
      )}

      {error && (
        <p className="estado error" role="alert">
          {error}
        </p>
      )}

      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
