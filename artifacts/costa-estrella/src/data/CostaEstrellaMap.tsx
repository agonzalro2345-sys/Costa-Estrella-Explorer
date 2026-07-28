import { useState } from "react";
import { PROVINCE_PATHS, MAP_VIEWBOX } from "./CostaEstrellaMapData";

// Mapea el nombre de circunscripción tal como aparece en @/data/elecciones.ts
// (con tildes y espacios) al id del <path> en el SVG del mapa.
// Las circunscripciones especiales que no son geográficas (Circ. Nacional,
// Internacional, Indígena) no tienen entrada aquí a propósito: no se pintan
// en el mapa, se muestran aparte como tarjetas/listas.
export const CIRCUNSCRIPCION_TO_PROVINCE_ID: Record<string, string> = {
  "Asturias": "Asturias",
  "Campofrío": "Campofrio",
  "Dorado": "Dorado",
  "Isla Azul": "Isla_Azul",
  "Isla de David": "Isla_de_David",
  "Lombardía": "Lombardia",
  "Monteverde": "Monteverde",
  "Naranjal": "Naranjal",
  "Romana": "Romana",
  "Rucanehuén": "Rucanehuen",
  "Ventura": "Ventura",
  "Aucahue": "Aucahue",
  "Barquitos": "Barquitos",
  "Córdoba": "Cordoba",
  "Epuquén": "Epuquen",
  "Fuenlabrada": "Fuenlabrada",
  "Gatos": "Gatos",
  "Malvinas": "Malvinas_e_Islas_del_Atlantico_Sur",
  "Navarro": "Navarro",
  "Potsdam": "Potsdam",
  "Reunión": "Reunion",
  "Zarbravo": "Zarbravo",
};

/** Nombres de circunscripción que NO son geográficas / no se pintan en el mapa. */
export const NON_MAP_CIRCUNSCRIPCIONES = new Set([
  "Circ. Nacional",
  "Internacional",
  "Indígena",
]);

export function isMappable(circName: string): boolean {
  return circName in CIRCUNSCRIPCION_TO_PROVINCE_ID;
}

interface ProvinceMapProps {
  /** Color de relleno para una circunscripción dada (nombre tal como en los datos). */
  colorFor: (circName: string) => string;
  /** Circunscripción actualmente resaltada (hover o selección desde la tabla). */
  hovered?: string | null;
  onHover?: (circName: string | null) => void;
  onSelect?: (circName: string) => void;
  className?: string;
}

// id de path -> nombre de circunscripción (inverso del mapeo de arriba)
const PROVINCE_ID_TO_CIRCUNSCRIPCION: Record<string, string> = Object.fromEntries(
  Object.entries(CIRCUNSCRIPCION_TO_PROVINCE_ID).map(([name, id]) => [id, name])
);

export function ProvinceMap({ colorFor, hovered, onHover, onSelect, className }: ProvinceMapProps) {
  const [internalHover, setInternalHover] = useState<string | null>(null);
  const activeHover = hovered !== undefined ? hovered : internalHover;

  function handleEnter(circName: string) {
    setInternalHover(circName);
    onHover?.(circName);
  }
  function handleLeave() {
    setInternalHover(null);
    onHover?.(null);
  }

  return (
    <svg
      viewBox={MAP_VIEWBOX}
      className={className ?? "w-full h-full block"}
      role="img"
      aria-label="Mapa de provincias de Costa Estrella"
    >
      <g>
        {Object.entries(PROVINCE_PATHS).map(([pathId, d]) => {
          const circName = PROVINCE_ID_TO_CIRCUNSCRIPCION[pathId];
          const fill = circName ? colorFor(circName) : "#e2e8f0";
          const isActive = !!circName && activeHover === circName;
          return (
            <path
              key={pathId}
              d={d}
              fill={fill}
              stroke="#ffffff"
              strokeWidth={isActive ? 3 : 1.2}
              opacity={activeHover && !isActive ? 0.55 : 1}
              style={{ cursor: circName ? "pointer" : "default", transition: "opacity 0.15s, stroke-width 0.15s" }}
              onMouseEnter={() => circName && handleEnter(circName)}
              onMouseLeave={handleLeave}
              onClick={() => circName && onSelect?.(circName)}
            >
              <title>{circName ?? pathId}</title>
            </path>
          );
        })}
      </g>
    </svg>
  );
}
