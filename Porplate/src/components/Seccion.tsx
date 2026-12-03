import type { ReactNode } from "react";
import Reveal from "./Reveal";

export default function Seccion({
  id,
  eyebrow,
  titulo,
  children,
}: {
  id: string;
  eyebrow: string;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="seccion" aria-labelledby={`${id}-titulo`}>
      <div className="contenedor">
        <Reveal className="seccion-cab">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={`${id}-titulo`}>{titulo}</h2>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
