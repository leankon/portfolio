// Validación de datos. Todo lo que llega al servidor pasa por acá antes de tocar la base.

// Convierte lo que escribió la persona en una URL http(s) válida.
//  - "github.com/usuario"      -> "https://github.com/usuario"
//  - "javascript:alert(1)"     -> null (se rechaza)
//  - ""                        -> ""
export function normalizarUrl(valor) {
  let v = String(valor ?? "").trim();
  if (!v) return "";
  // Una ruta como "/algo" o "//sitio.com" no es una dirección web: no se le agrega https://.
  if (v.startsWith("/") || v.startsWith("\\")) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = `https://${v}`;
  try {
    const url = new URL(v);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_MES = /^\d{4}-(0[1-9]|1[0-2])$/;
const REGEX_IMAGEN_PROPIA = /^\/api\/imagenes\/\d+$/;
const REGEX_IMAGEN_PORTFOLIO =
  /^\/api\/portfolios\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/imagenes\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
export function leerId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Valida un campo según su especificación. Devuelve { valor } o { error }.
function validarCampo(clave, spec, entrada) {
  const et = spec.et ?? clave;
  const max = spec.max ?? 300;

  switch (spec.tipo) {
    case "texto": {
      if (typeof entrada !== "string") return { error: `${et} debe ser texto.` };
      const v = entrada.trim();
      if (spec.req && v === "") return { error: `${et} es obligatorio.` };
      if (v.length > max) return { error: `${et} es demasiado largo (máximo ${max} caracteres).` };
      return { valor: v };
    }
    case "email": {
      if (typeof entrada !== "string") return { error: `${et} debe ser texto.` };
      const v = entrada.trim();
      if (v === "") return spec.req ? { error: `${et} es obligatorio.` } : { valor: "" };
      if (v.length > 200 || !REGEX_EMAIL.test(v)) return { error: `${et} no es un email válido.` };
      return { valor: v };
    }
    case "url": {
      if (typeof entrada !== "string") return { error: `${et} debe ser texto.` };
      const v = normalizarUrl(entrada);
      if (v === null) return { error: `${et} no es un link válido (tiene que ser http o https).` };
      if (spec.req && v === "") return { error: `${et} es obligatorio.` };
      if (v.length > 500) return { error: `${et} es demasiado largo.` };
      return { valor: v };
    }

case "imagen_portfolio": {
  if (typeof entrada !== "string") {
    return { error: `${et} debe ser texto.` };
  }

  const v = entrada.trim();

  if (REGEX_IMAGEN_PORTFOLIO.test(v)) {
    return { valor: v };
  }

  const url = normalizarUrl(v);

  if (url === null) {
    return { error: `${et} no es una imagen válida.` };
  }

  if (url.length > 500) {
    return { error: `${et} es demasiado largo.` };
  }

  return { valor: url };
}

    case "imagen": {
      if (typeof entrada !== "string") return { error: `${et} debe ser texto.` };
      const v = entrada.trim();
      if (REGEX_IMAGEN_PROPIA.test(v)) return { valor: v };
      const url = normalizarUrl(v);
      if (url === null) return { error: `${et} no es un link válido.` };
      return { valor: url };
    }
    case "bool": {
      if (typeof entrada !== "boolean") return { error: `${et} debe ser verdadero o falso.` };
      return { valor: entrada };
    }
    case "mes": {
      if (typeof entrada !== "string") return { error: `${et} debe ser texto.` };
      const v = entrada.trim();
      if (v !== "" && !REGEX_MES.test(v)) return { error: `${et} tiene que tener el formato AAAA-MM.` };
      if (spec.req && v === "") return { error: `${et} es obligatorio.` };
      return { valor: v };
    }
    case "enum": {
      if (!spec.valores.includes(entrada)) {
        return { error: `${et} tiene que ser uno de: ${spec.valores.join(", ")}.` };
      }
      return { valor: entrada };
    }
    case "slug": {
      if (typeof entrada !== "string") return { error: `${et} debe ser texto.` };
      const v = entrada.trim().toLowerCase();
      if (v !== "" && !/^[a-z0-9]{1,40}$/.test(v)) return { error: `${et} no es válido.` };
      return { valor: v };
    }
    case "lista": {
      if (!Array.isArray(entrada)) return { error: `${et} debe ser una lista.` };
      if (entrada.length > 20) return { error: `${et} tiene demasiados elementos (máximo 20).` };
      const items = [];
      for (const item of entrada) {
        if (typeof item !== "string") return { error: `${et} debe ser una lista de textos.` };
        const t = item.trim();
        if (t === "") continue;
        if (t.length > 40) return { error: `Un elemento de ${et} es demasiado largo (máximo 40).` };
        if (!items.includes(t)) items.push(t);
      }
      return { valor: items };
    }
    default:
      return { error: `Campo desconocido: ${clave}.` };
  }
}

// Valida un objeto completo contra un conjunto de campos.
//  - crear: true  -> los obligatorios tienen que estar.
//  - crear: false -> solo se validan los que llegaron (actualización parcial).
// Los campos que no están en la especificación se ignoran (nunca llegan a la base).
export function validar(body, campos, { crear }) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { error: "El cuerpo del pedido tiene que ser un objeto JSON." };
  }
  const datos = {};
  for (const [clave, spec] of Object.entries(campos)) {
    const presente = Object.prototype.hasOwnProperty.call(body, clave) && body[clave] !== undefined;
    if (!presente) {
      if (crear && spec.req) return { error: `${spec.et ?? clave} es obligatorio.` };
      continue;
    }
    const r = validarCampo(clave, spec, body[clave]);
    if (r.error) return { error: r.error };
    datos[clave] = r.valor;
  }
  return { datos };
}

export function leerImagenPortfolio(valor) {
  if (typeof valor !== "string") return null;

  const resultado =
    REGEX_IMAGEN_PORTFOLIO.exec(valor);

  if (!resultado) return null;

  return {
    portfolioId: resultado[1],
    imagenId: resultado[2],
  };
}
