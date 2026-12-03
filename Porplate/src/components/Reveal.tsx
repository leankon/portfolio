import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

// Hace que el contenido aparezca suavemente la primera vez que entra en pantalla.
// Si la persona tiene activada la opción de "reducir movimiento", el CSS lo muestra directo.
export default function Reveal({
  children,
  className = "",
  retraso = 0,
  como = "div",
}: {
  children: ReactNode;
  className?: string;
  retraso?: number; // milisegundos
  como?: ElementType;
}) {
  const Etiqueta: ElementType = como;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("in");
      return;
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          el.classList.add("in");
          observador.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <Etiqueta
      ref={ref}
      className={`reveal ${className}`.trim()}
      style={{ "--retraso": `${retraso}ms` } as CSSProperties}
    >
      {children}
    </Etiqueta>
  );
}
