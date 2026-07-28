// Logos de partidos, coaliciones y fotos de candidatos.
//
// Se usa import.meta.glob con as:"url" para que Vite procese los assets
// correctamente tanto en modo dev como en producción.

const allAssets = import.meta.glob("../../../../attached_assets/**/*", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

function asset(filename: string): string {
  const key = `../../../../attached_assets/${filename}`;
  return allAssets[key] ?? "";
}

// ─────────────────────────── Logos de partidos ───────────────────────────
export const PARTY_LOGOS: Record<string, string> = {
  PSD: asset("PS_(2)_1778386469273.png"),
  PC: asset("Copia_de_PS_(1)_1778386469272.png"),
  PL: asset("Partido_Liberal_(1)_1778386469273.png"),
  PE: asset("Copia_de_PS_(2)_1778386469271.png"),
  PV: asset("Copia_de_PS_1778386469273.png"),
  PDC: asset("Copia_de_PS_(6)_1778386469270.png"),
  CC: asset("Podcast_Show_Logo__2_-removebg-preview_1778386469274.png"),
  PRD: asset("Copia_de_PS_(19)_1778386469267.png"),
  RN: asset("Copia_de_PS_1778386385381.png"),
  PNL: asset("Copia_de_PS_(8)_1778386469270.png"),
  PRO: asset("Copia_de_PS_(23)_1778386469267.png"),
  PT: asset("Copia_de_PS_(11)_1778386469269.png"),
  "F&L": asset("Copia_de_PS_(16)_1778386469269.png"),
  "D&E": asset("Copia_de_PS_(26)_1778386469265.png"),
  PCCE: asset("Copia_de_PS_(17)_1778386469268.png"),
  FP: asset("fp.png"),
  UC: asset("uc.png"),
  SP: asset("sp.png"),
  APA: asset("Copia_de_PS_(24)_1778386469266.png"),
};

// ─────────────────────────── Coaliciones presidenciales ───────────────────────────
export interface CoalitionAsset {
  logo: string;
  color: string;
}

// Clave = la etiqueta de la coalición tal como la devuelve parseCoalicion(...).label
export const COALITION_ASSETS: Record<string, CoalitionAsset> = {
  "Frente Amplio": { logo: asset("Frente Amplio.png"), color: "#FF0058" },
  "Nos Une": { logo: asset("Nos Une.png"), color: "#2F4AB8" },
  Avanza: { logo: asset("Avanza.png"), color: "#FF482F" },
  Libertad: { logo: asset("Libertad.png"), color: "#431872" },
  "Un Nuevo Camino": { logo: asset("Un Nuevo Camino.png"), color: "#FF209E" },
  "Frente de Izquierda": {
    logo: asset("Frente de Izquierda.png"),
    color: "#B12121",
  },
};

// ─────────────────────────── Fotos de candidatos ───────────────────────────
export const CANDIDATE_PHOTOS: Record<string, string> = {
  "Tomás León Rosenbauer": asset("rosenbauer.png"),
  "Julieta Kravitz de la Hoz": asset("kravitz.png"),
  "Carlos Arturo Molano": asset("molano.png"),
  "Cristina Restrepo": asset("restrepo.png"),
  "Catalina Braun": asset("braun.png"),
  "Alejandro Müller": asset("muller.png"),
  "Carlos Ramos": asset("ramos.png"),
  "Marco Tulio Pontussi": asset("pontussi.png"),
  "Miguel Ángel Rossatti": asset("rossati.png"),
  "Fernando Skidelski": asset("skidelski.png"),
  "Josefina Morales": asset("morales.png"),
  "Dora Feldman": asset("feldman.png"),
};

// ─────────────────────────── Helpers de emparejamiento ───────────────────────────

function normalizeName(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Busca la foto de un candidato por nombre, con match exacto y luego tolerante. */
export function findCandidatePhoto(name: string): string | undefined {
  if (CANDIDATE_PHOTOS[name]) return CANDIDATE_PHOTOS[name] || undefined;
  const target = normalizeName(name);
  const targetWords = target.split(/\s+/);
  let best: { key: string; score: number } | undefined;
  for (const key of Object.keys(CANDIDATE_PHOTOS)) {
    const keyWords = normalizeName(key).split(/\s+/);
    const shared = targetWords.filter((w) => keyWords.includes(w)).length;
    if (shared > 0 && (!best || shared > best.score)) {
      best = { key, score: shared };
    }
  }
  const result = best ? CANDIDATE_PHOTOS[best.key] : undefined;
  return result || undefined;
}

/** Busca los assets de una coalición por su label (tolerante a mayúsculas/tildes). */
export function findCoalitionAsset(label: string): CoalitionAsset | undefined {
  if (COALITION_ASSETS[label]) return COALITION_ASSETS[label];
  const target = normalizeName(label);
  const key = Object.keys(COALITION_ASSETS).find(
    (k) => normalizeName(k) === target,
  );
  return key ? COALITION_ASSETS[key] : undefined;
}
