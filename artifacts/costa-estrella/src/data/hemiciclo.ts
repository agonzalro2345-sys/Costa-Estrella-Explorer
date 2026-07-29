/**
 * hemiciclo.ts
 * ─────────────────────────────────────────────────────────────────
 * Motor de distribución de escaños en semicírculo, portado del
 * algoritmo "parliament diagram" usado en script.js (Gran Colombia).
 *
 * A diferencia del `hemiRows`/`getOrderedCoordinates` original de
 * Congreso.tsx y Elecciones.tsx (filas a radio fijo + separación por
 * arco), este motor calcula el número óptimo de filas concéntricas
 * para el total de escaños dado, y reparte los puntos de forma que
 * el tamaño y espaciado se vean uniformes sin importar si hay 3,
 * 100 o 500 escaños.
 *
 * Se usa exactamente igual que la función que reemplaza:
 *
 *   const coords = getOrderedCoordinates(flat.length, CX, CY);
 *   // coords[i] = { x, y, angle }, ya ordenado de izquierda a derecha
 *
 * y además expone `getSeatRadius(totalSeats)` para que el radio del
 * punto (antes un CIRCLE_R fijo) se adapte al número de filas.
 */

// Capacidad máxima acumulada de escaños para 1, 2, 3... filas.
// (misma tabla que usa script.js — es una tabla estándar de estos
// diagramas, no hace falta tocarla)
const ROW_CAPACITY = [
  3, 15, 33, 61, 95, 138, 189, 247, 313, 388, 469, 559, 657, 762, 876, 997,
  1126, 1263, 1408, 1560, 1722, 1889, 2066, 2250, 2442, 2641, 2850, 3064,
  3289, 3519, 3759, 4005, 4261, 4522, 4794, 5071, 5358, 5652, 5953, 6263,
  6581, 6906, 7239, 7581, 7929, 8287, 8650, 9024, 9404, 9793, 10187, 10594,
  11003, 11425, 11850, 12288, 12729, 13183, 13638, 14109, 14580, 15066,
  15553, 16055, 16557, 17075, 17592, 18126, 18660, 19208, 19758, 20323,
  20888, 21468, 22050, 22645, 23243, 23853, 24467, 25094, 25723, 26364,
  27011, 27667, 28329, 29001, 29679, 30367, 31061,
];

function pickRowCount(totalSeats: number): number {
  for (let i = 0; i < ROW_CAPACITY.length; i++) {
    if (ROW_CAPACITY[i] >= totalSeats) return i + 1;
  }
  // Fallback absurdo (millones de escaños): nunca debería pasar
  return ROW_CAPACITY.length;
}

export interface HemiCoord {
  x: number;
  y: number;
  angle: number;
}

/**
 * Calcula las coordenadas de `totalSeats` puntos distribuidos en un
 * semicírculo, ya ordenadas de izquierda a derecha (mismo contrato
 * que la función que reemplaza en Congreso.tsx / Elecciones.tsx).
 *
 * @param totalSeats  número total de escaños a ubicar
 * @param cx, cy      centro del semicírculo (coincide con el CX/CY del <svg>)
 * @param scale       radio en px del anillo más externo (normalizado a 1.75
 *                    unidades internas). 100 da un resultado equivalente al
 *                    tamaño que ya usan ambos componentes (R0=60, DR=26).
 */
export function getOrderedCoordinates(
  totalSeats: number,
  cx = 250,
  cy = 255,
  scale = 100,
): HemiCoord[] {
  if (totalSeats <= 0) return [];
  if (totalSeats === 1) return [{ x: cx, y: cy - scale, angle: Math.PI / 2 }];

  const nbRows = pickRowCount(totalSeats);
  const spotRadius = 0.4 / nbRows; // radio normalizado del punto (mismo valor usado en getSeatRadius)

  // 1) ¿Cuántas de las filas más internas "sobran" para este total?
  //    (si totalSeats no llena la capacidad máxima de nbRows filas,
  //    se descartan las filas centrales y se reparte diagram_fullness
  //    entre las filas restantes)
  let handledSpots = 0;
  let discardedRows = 0;
  let diagramFullness = 1;
  for (let i = nbRows; i > 0; i--) {
    const magic = 3 * nbRows + 4 * i - 2;
    const maxSpots = Math.PI / (2 * Math.asin(2 / magic));
    handledSpots += Math.floor(maxSpots);
    if (handledSpots >= totalSeats) {
      discardedRows = i - 1;
      diagramFullness = totalSeats / handledSpots;
      break;
    }
  }

  // 2) Ubicar los puntos fila por fila (radio normalizado 0.75 → 1.75)
  const raw: { angle: number; rowRadius: number }[] = [];
  const appendRow = (nbSeats: number, rowRadius: number) => {
    if (nbSeats <= 0) return;
    const sinRR = Math.sin(spotRadius / rowRadius);
    for (let i = 0; i < nbSeats; i++) {
      const angle =
        nbSeats === 1
          ? Math.PI / 2
          : (i * (Math.PI - 2 * sinRR)) / (nbSeats - 1) + sinRR;
      raw.push({ angle, rowRadius });
    }
  };

  for (let i = 1 + discardedRows; i < nbRows; i++) {
    const magic = 3 * nbRows + 4 * i - 2;
    const maxSpots = Math.PI / (2 * Math.asin(2 / magic));
    appendRow(Math.floor(diagramFullness * maxSpots), magic / (4 * nbRows));
  }
  // La fila más externa se llena con lo que sobre, para que el total cuadre exacto
  const leftover = totalSeats - raw.length;
  appendRow(leftover, (7 * nbRows - 2) / (4 * nbRows));

  // 3) Convertir a coordenadas de pantalla y ordenar de izquierda a derecha
  const coords: HemiCoord[] = raw.map(({ angle, rowRadius }) => ({
    x: cx + rowRadius * scale * Math.cos(angle),
    y: cy - rowRadius * scale * Math.sin(angle),
    angle,
  }));

  return coords.sort((a, b) => b.angle - a.angle);
}

/**
 * Radio recomendado (px) para cada punto del hemiciclo, según cuántas
 * filas concéntricas requiera `totalSeats`. Reemplaza al CIRCLE_R fijo:
 * con pocos escaños (pocas filas) el punto es más grande; con muchos
 * escaños (más filas) se reduce para que quepan sin encimarse.
 *
 * Usa el mismo `scale` que le pasaste a getOrderedCoordinates.
 */
export function getSeatRadius(totalSeats: number, scale = 100): number {
  if (totalSeats <= 0) return 6.5;
  const nbRows = pickRowCount(totalSeats);
  const spotRadius = 0.4 / nbRows;
  return Math.max(2.4, spotRadius * scale * 1.1);
}
