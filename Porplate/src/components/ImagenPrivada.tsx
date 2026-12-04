
import { useEffect, useState } from "react";
import { obtenerImagenPortfolio } from "../lib/portfolios";

type Props = {
  url: string;
  portfolioId: string;
  alt?: string;
  className?: string;
};

const REFERENCIA =
  /^\/api\/portfolios\/([0-9a-f-]{36})\/imagenes\/([0-9a-f-]{36})$/;

export default function ImagenPrivada({
  url,
  portfolioId,
  alt = "Imagen del portfolio",
  className,
}: Props) {
  const [src, setSrc] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let activo = true;
    let temporal = "";

    setSrc("");
    setError(false);

    if (!url) return;

    const referencia = REFERENCIA.exec(url);

    if (!referencia) {
      try {
        const externa = new URL(url);

        if (
          externa.protocol === "https:" ||
          externa.protocol === "http:"
        ) {
          setSrc(externa.href);
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      }

      return;
    }

    const [, id, imagenId] = referencia;

    if (id !== portfolioId) {
      setError(true);
      return;
    }

    obtenerImagenPortfolio(portfolioId, imagenId)
      .then((blob) => {
        if (!activo) return;

        temporal = URL.createObjectURL(blob);
        setSrc(temporal);
      })
      .catch(() => {
        if (activo) setError(true);
      });

    return () => {
      activo = false;

      if (temporal) {
        URL.revokeObjectURL(temporal);
      }
    };
  }, [url, portfolioId]);

  if (!url) return null;

  if (error) {
    return (
      <p className="tenue">
        No se pudo cargar la imagen.
      </p>
    );
  }

  if (!src) {
    return <p className="tenue">Cargando imagen...</p>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setError(true)}
      style={{
        display: "block",
        maxWidth: "100%",
        maxHeight: 280,
        objectFit: "contain",
        borderRadius: 12,
        margin: "15px 0",
      }}
    />
  );
}
