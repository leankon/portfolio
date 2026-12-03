import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { imgUrl, pedir } from "../lib/api";
import { achicarImagen } from "../lib/utiles";
import { sugerirIcono } from "../lib/iconos";
import { useIconos } from "../hooks/useIconos";
import IconoTech from "../components/IconoTech";
import { ICerrar } from "../components/Iconos";
import { useAdmin } from "./admin-ctx";

export type CampoDef = {
  nombre: string;
  etiqueta: string;
  tipo: "texto" | "textarea" | "email" | "url" | "imagen" | "bool" | "select" | "tags" | "mes" | "icono";
  ayuda?: string;
  placeholder?: string;
  obligatorio?: boolean;
  opciones?: { valor: string; etiqueta: string }[];
  maxLado?: number; // para imágenes: lado máximo en píxeles
  completo?: boolean; // ocupa todo el ancho del formulario
  max?: number;
};

export type Valores = Record<string, unknown>;

const comoTexto = (v: unknown) => (typeof v === "string" ? v : "");

// ---------- Imagen: subir un archivo o pegar un link ----------

export function CampoImagen({
  valor,
  onChange,
  maxLado = 1400,
  redonda = false,
}: {
  valor: string;
  onChange: (nuevo: string) => void;
  maxLado?: number;
  redonda?: boolean;
}) {
  const { mensajeDeError } = useAdmin();
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const entrada = useRef<HTMLInputElement>(null);

  async function elegir(archivo: File | undefined) {
    if (!archivo) return;
    setError("");
    setSubiendo(true);
    try {
      const imagen = await achicarImagen(archivo, maxLado);
      const { url } = await pedir<{ url: string }>("/api/imagenes", { method: "POST", imagen, admin: true });
      onChange(url);
    } catch (e) {
      setError(e instanceof Error && !("status" in e) ? e.message : mensajeDeError(e));
    } finally {
      setSubiendo(false);
      if (entrada.current) entrada.current.value = "";
    }
  }

  return (
    <div className="campo-imagen">
      <div className={`imagen-vista ${redonda ? "redonda" : ""}`}>
        {valor ? <img src={imgUrl(valor)} alt="" /> : <span>Sin imagen</span>}
      </div>
      <div className="imagen-controles">
        <div className="fila-botones">
          <button type="button" className="btn btn-suave btn-chico" onClick={() => entrada.current?.click()} disabled={subiendo}>
            {subiendo ? "Subiendo…" : "Subir imagen"}
          </button>
          {valor && (
            <button type="button" className="btn btn-suave btn-chico" onClick={() => onChange("")}>
              Quitar
            </button>
          )}
        </div>
        <input
          ref={entrada}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => void elegir(e.target.files?.[0])}
        />
        <input
          type="text"
          value={valor.startsWith("/api/") ? "" : valor}
          onChange={(e) => onChange(e.target.value)}
          placeholder={valor.startsWith("/api/") ? "Imagen subida ✓ (o pegá otro link)" : "…o pegá el link de una imagen"}
          aria-label="Link de la imagen"
        />
        {error && <p className="estado error">{error}</p>}
      </div>
    </div>
  );
}

// ---------- Etiquetas (tecnologías) ----------

function CampoTags({ valor, onChange }: { valor: string[]; onChange: (v: string[]) => void }) {
  const [texto, setTexto] = useState("");

  function agregar(crudo: string) {
    const nuevo = crudo.trim();
    if (!nuevo) return;
    if (!valor.some((v) => v.toLowerCase() === nuevo.toLowerCase())) onChange([...valor, nuevo]);
    setTexto("");
  }

  function alTeclear(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      agregar(texto);
    } else if (e.key === "Backspace" && texto === "" && valor.length > 0) {
      onChange(valor.slice(0, -1));
    }
  }

  return (
    <div className="campo-tags">
      {valor.map((tag) => (
        <span key={tag} className="chip chip-tag">
          {tag}
          <button type="button" onClick={() => onChange(valor.filter((v) => v !== tag))} aria-label={`Quitar ${tag}`}>
            <ICerrar size={12} />
          </button>
        </span>
      ))}
      <input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={alTeclear}
        onBlur={() => agregar(texto)}
        placeholder={valor.length === 0 ? "Escribí y apretá Enter" : "Agregar…"}
        maxLength={40}
        aria-label="Agregar tecnología"
      />
    </div>
  );
}

// ---------- Ícono de una skill ----------

function CampoIcono({
  valor,
  onChange,
  nombre,
}: {
  valor: string;
  onChange: (v: string) => void;
  nombre: string;
}) {
  const iconos = useIconos();
  const ultimaSugerencia = useRef("");

  // Mientras el ícono esté vacío (o sea el que se sugirió solo), acompaña al nombre de la skill.
  useEffect(() => {
    if (!iconos) return;
    const sugerido = sugerirIcono(nombre, iconos);
    const manual = valor !== "" && valor !== ultimaSugerencia.current;
    if (manual) return;
    ultimaSugerencia.current = sugerido;
    if (sugerido !== valor) onChange(sugerido);
  }, [nombre, iconos, valor, onChange]);

  const conocido = iconos && valor && iconos[valor];

  return (
    <div className="campo-icono">
      <span className="icono-vista">
        {conocido ? <IconoTech slug={valor} iconos={iconos} size={22} /> : <span className="tenue">—</span>}
      </span>
      <input
        list="lista-iconos"
        value={valor}
        onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ""))}
        placeholder="react, python, docker…"
        maxLength={40}
        aria-label="Ícono"
      />
      <datalist id="lista-iconos">
        {iconos && Object.entries(iconos).map(([slug, { t }]) => <option key={slug} value={slug} label={t} />)}
      </datalist>
    </div>
  );
}

// ---------- Un campo cualquiera, según su tipo ----------

export function CampoForm({
  def,
  valores,
  onChange,
}: {
  def: CampoDef;
  valores: Valores;
  onChange: (nombre: string, valor: unknown) => void;
}) {
  const valor = valores[def.nombre];
  const id = `campo-${def.nombre}`;
  const cambiar = (v: unknown) => onChange(def.nombre, v);

  let control;
  switch (def.tipo) {
    case "textarea":
      control = (
        <textarea
          id={id}
          rows={4}
          value={comoTexto(valor)}
          onChange={(e) => cambiar(e.target.value)}
          maxLength={def.max ?? 1200}
          placeholder={def.placeholder}
        />
      );
      break;
    case "select":
      control = (
        <select id={id} value={comoTexto(valor)} onChange={(e) => cambiar(e.target.value)}>
          {def.opciones?.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.etiqueta}
            </option>
          ))}
        </select>
      );
      break;
    case "bool":
      control = (
        <label className="interruptor">
          <input type="checkbox" id={id} checked={valor === true} onChange={(e) => cambiar(e.target.checked)} />
          <span>{def.placeholder ?? "Sí"}</span>
        </label>
      );
      break;
    case "imagen":
      control = <CampoImagen valor={comoTexto(valor)} onChange={cambiar} maxLado={def.maxLado} />;
      break;
    case "tags":
      control = <CampoTags valor={Array.isArray(valor) ? (valor as string[]) : []} onChange={cambiar} />;
      break;
    case "icono":
      control = <CampoIcono valor={comoTexto(valor)} onChange={cambiar} nombre={comoTexto(valores.nombre)} />;
      break;
    case "mes":
      control = <input id={id} type="month" value={comoTexto(valor)} onChange={(e) => cambiar(e.target.value)} />;
      break;
    default:
      control = (
        <input
          id={id}
          type={def.tipo === "email" ? "email" : "text"}
          value={comoTexto(valor)}
          onChange={(e) => cambiar(e.target.value)}
          maxLength={def.max ?? 300}
          placeholder={def.placeholder}
          required={def.obligatorio}
        />
      );
  }

  return (
    <div className={`campo ${def.completo ? "completo" : ""}`}>
      <label htmlFor={id}>
        {def.etiqueta}
        {def.obligatorio && <span className="obligatorio"> *</span>}
      </label>
      {control}
      {def.ayuda && <p className="ayuda">{def.ayuda}</p>}
    </div>
  );
}
