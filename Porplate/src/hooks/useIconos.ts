import { useEffect, useState } from "react";
import { cargarIconos, type MapaIconos } from "../lib/iconos";

// Devuelve los íconos de tecnologías cuando terminan de cargar (mientras tanto, null).
export function useIconos(): MapaIconos | null {
  const [iconos, setIconos] = useState<MapaIconos | null>(null);

  useEffect(() => {
    let vigente = true;
    cargarIconos()
      .then((mapa) => {
        if (vigente) setIconos(mapa);
      })
      .catch(() => {
        /* sin íconos, las etiquetas se muestran solo con texto */
      });
    return () => {
      vigente = false;
    };
  }, []);

  return iconos;
}
