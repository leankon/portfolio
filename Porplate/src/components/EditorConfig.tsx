
import { useEffect, useState } from "react";
import {
  obtenerConfig,
  guardarConfig,
  type ConfigPortfolio,
  type SeccionConfig,
} from "../lib/portfolios";

const NOMBRES: Record<SeccionConfig, string> = {
  proyectos: "Proyectos",
  skills: "Habilidades",
  idiomas: "Idiomas",
  experiencia: "Experiencia y educación",
  certificados: "Certificados",
  contacto: "Contacto",
};

const COLORES = [
  "#5145E5",
  "#2563EB",
  "#16A34A",
  "#DC2626",
  "#EA580C",
  "#9333EA",
];

export default function EditorConfig({
  portfolioId,
}: {
  portfolioId: string;
}) {
  const [config, setConfig] =
    useState<ConfigPortfolio | null>(null);

  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;

    setConfig(null);
    setError("");
    setAviso("");

    obtenerConfig(portfolioId)
      .then((datos) => {
        if (activo) setConfig(datos);
      })
      .catch((err) => {
        if (activo) setError(err.message);
      });

    return () => {
      activo = false;
    };
  }, [portfolioId]);

  function cambiar<K extends keyof ConfigPortfolio>(
    campo: K,
    valor: ConfigPortfolio[K]
  ) {
    setConfig((anterior) =>
      anterior
        ? { ...anterior, [campo]: valor }
        : anterior
    );

    setAviso("");
  }

  function alternarSeccion(seccion: SeccionConfig) {
    if (!config) return;

    const visibles = config.secciones_visibles;

    cambiar(
      "secciones_visibles",
      visibles.includes(seccion)
        ? visibles.filter((s) => s !== seccion)
        : [...visibles, seccion]
    );
  }

  function mover(indice: number, direccion: number) {
    if (!config) return;

    const orden = [...config.orden_secciones];
    const destino = indice + direccion;

    if (destino < 0 || destino >= orden.length) return;

    [orden[indice], orden[destino]] = [
      orden[destino],
      orden[indice],
    ];

    cambiar("orden_secciones", orden);
  }

  async function guardar() {
    if (!config) return;

    setGuardando(true);
    setError("");
    setAviso("");

    try {
      const resultado = await guardarConfig(
        portfolioId,
        config
      );

      setConfig(resultado);
      setAviso("Configuración guardada correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al guardar."
      );
    } finally {
      setGuardando(false);
    }
  }

  if (!config) {
    return (
      <section>
        <h2>Personalización</h2>
        <p>{error || "Cargando configuración..."}</p>
      </section>
    );
  }

  const oscuro =
    config.tema === "oscuro" ||
    (config.tema === "automatico" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <section style={{ marginTop: 40 }}>
      <h2>Personalización</h2>

      <p>Elegí cómo querés que se vea tu portfolio.</p>

      <fieldset
        disabled={guardando}
        style={{ border: 0, padding: 0 }}
      >
        <div className="campo">
          <label>Color principal</label>

          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            {COLORES.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Elegir color ${color}`}
                aria-pressed={
                  config.color_principal === color
                }
                onClick={() =>
                  cambiar("color_principal", color)
                }
                style={{
                  background: color,
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  cursor: "pointer",
                  border:
                    config.color_principal === color
                      ? "3px solid currentColor"
                      : "1px solid transparent",
                }}
              />
            ))}

            <input
              type="color"
              aria-label="Color personalizado"
              value={config.color_principal}
              onChange={(e) =>
                cambiar("color_principal", e.target.value)
              }
            />
          </div>
        </div>

        <div className="campo">
          <label htmlFor="config-tipografia">
            Tipografía
          </label>

          <select
            id="config-tipografia"
            value={config.tipografia}
            onChange={(e) =>
              cambiar(
                "tipografia",
                e.target.value as ConfigPortfolio["tipografia"]
              )
            }
          >
            <option value="Inter">Inter</option>
            <option value="Roboto">Roboto</option>
            <option value="Poppins">Poppins</option>
            <option value="Montserrat">Montserrat</option>
          </select>
        </div>

        <div className="campo">
          <label htmlFor="config-tema">Tema</label>

          <select
            id="config-tema"
            value={config.tema}
            onChange={(e) =>
              cambiar(
                "tema",
                e.target.value as ConfigPortfolio["tema"]
              )
            }
          >
            <option value="claro">Claro</option>
            <option value="oscuro">Oscuro</option>
            <option value="automatico">Automático</option>
          </select>
        </div>

        <div className="campo">
          <label htmlFor="config-idioma">Idioma</label>

          <select
            id="config-idioma"
            value={config.idioma}
            onChange={(e) =>
              cambiar(
                "idioma",
                e.target.value as ConfigPortfolio["idioma"]
              )
            }
          >
            <option value="es">Español</option>
            <option value="en">Inglés</option>
          </select>
        </div>

        <h3>Orden y visibilidad de secciones</h3>

        {config.orden_secciones.map((seccion, indice) => (
          <div
            key={seccion}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 0",
              borderBottom: "1px solid #8883",
            }}
          >
            <label style={{ flex: 1 }}>
              <input
                type="checkbox"
                checked={config.secciones_visibles.includes(
                  seccion
                )}
                onChange={() => alternarSeccion(seccion)}
              />

              {" "}{NOMBRES[seccion]}
            </label>

            <button
              type="button"
              className="btn btn-suave"
              aria-label={`Subir ${NOMBRES[seccion]}`}
              disabled={indice === 0}
              onClick={() => mover(indice, -1)}
            >
              ↑
            </button>

            <button
              type="button"
              className="btn btn-suave"
              aria-label={`Bajar ${NOMBRES[seccion]}`}
              disabled={
                indice === config.orden_secciones.length - 1
              }
              onClick={() => mover(indice, 1)}
            >
              ↓
            </button>
          </div>
        ))}

        <h3 style={{ marginTop: 24 }}>Vista previa</h3>

        <div
          style={{
            background: oscuro ? "#171717" : "#ffffff",
            color: oscuro ? "#ffffff" : "#171717",
            fontFamily: `${config.tipografia}, sans-serif`,
            borderRadius: 16,
            padding: 24,
            border: "1px solid #8884",
          }}
        >
          <p style={{ color: config.color_principal }}>
            {config.idioma === "es"
              ? "Bienvenido a mi portfolio"
              : "Welcome to my portfolio"}
          </p>

          <h2>
            {config.idioma === "es"
              ? "Tu nombre"
              : "Your name"}
          </h2>

          <p>
            {config.idioma === "es"
              ? "Desarrollador y creador digital"
              : "Developer and digital creator"}
          </p>

          <hr style={{ borderColor: config.color_principal }} />

          {config.orden_secciones
            .filter((s) =>
              config.secciones_visibles.includes(s)
            )
            .map((s) => (
              <div
                key={s}
                style={{
                  padding: 12,
                  marginTop: 10,
                  borderLeft: `3px solid ${config.color_principal}`,
                }}
              >
                {NOMBRES[s]}
              </div>
            ))}
        </div>

        <button
          type="button"
          className="btn btn-primario"
          style={{ marginTop: 20 }}
          onClick={guardar}
          disabled={guardando}
        >
          {guardando
            ? "Guardando..."
            : "Guardar personalización"}
        </button>
      </fieldset>

      {error && <p role="alert">{error}</p>}
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
