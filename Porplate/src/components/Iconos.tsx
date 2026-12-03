import type { ReactNode } from "react";
import { GITHUB, LINKEDIN, X } from "../data/marcas";

type Props = { size?: number };

// Íconos de marcas (rellenos).
function Marca({ d, size = 20 }: Props & { d: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

// Íconos de interfaz (solo línea).
function Linea({ size = 20, children }: Props & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IGitHub = (p: Props) => <Marca d={GITHUB} {...p} />;
export const ILinkedIn = (p: Props) => <Marca d={LINKEDIN} {...p} />;
export const IX = (p: Props) => <Marca d={X} {...p} />;

export const IMail = (p: Props) => (
  <Linea {...p}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-10 7L2 7" />
  </Linea>
);
export const IGlobo = (p: Props) => (
  <Linea {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </Linea>
);
export const ISol = (p: Props) => (
  <Linea {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </Linea>
);
export const ILuna = (p: Props) => (
  <Linea {...p}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </Linea>
);
export const IMenu = (p: Props) => (
  <Linea {...p}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </Linea>
);
export const ICerrar = (p: Props) => (
  <Linea {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Linea>
);
export const IExterno = (p: Props) => (
  <Linea {...p}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
  </Linea>
);
export const ICodigo = (p: Props) => (
  <Linea {...p}>
    <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
  </Linea>
);
export const IBuscar = (p: Props) => (
  <Linea {...p}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </Linea>
);
export const IUbicacion = (p: Props) => (
  <Linea {...p}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </Linea>
);
export const IDescarga = (p: Props) => (
  <Linea {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
  </Linea>
);
export const ICopiar = (p: Props) => (
  <Linea {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Linea>
);
export const ITilde = (p: Props) => (
  <Linea {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Linea>
);
export const IFlechaArriba = (p: Props) => (
  <Linea {...p}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </Linea>
);
export const IFlechaAbajo = (p: Props) => (
  <Linea {...p}>
    <path d="M12 5v14M19 12l-7 7-7-7" />
  </Linea>
);
export const IMas = (p: Props) => (
  <Linea {...p}>
    <path d="M12 5v14M5 12h14" />
  </Linea>
);
export const ILapiz = (p: Props) => (
  <Linea {...p}>
    <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </Linea>
);
export const IBasura = (p: Props) => (
  <Linea {...p}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
  </Linea>
);
export const IEstrella = (p: Props) => (
  <Linea {...p}>
    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </Linea>
);
export const IDiploma = (p: Props) => (
  <Linea {...p}>
    <circle cx="12" cy="9" r="6" />
    <path d="m8.5 14-1.5 8 5-3 5 3-1.5-8" />
  </Linea>
);
