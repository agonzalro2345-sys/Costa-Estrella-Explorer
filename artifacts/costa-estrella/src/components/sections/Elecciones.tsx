import { useId, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Vote,
  Landmark,
  Users2,
  Search,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import {
  PARTIES,
  PARTY_COLORS,
  PARTY_ORDER,
  contrastText,
  fmt,
} from "@/data/costaEstrella";
import {
  CAMARA_RESULTS,
  SENADO_RESULTS,
  PRESIDENCIAL_RESULTS,
  OTHER_PARTY_NAMES,
  OTHER_PARTY_COLORS,
  parseCoalicion,
  parseCandidatura,
  candVotesTotal,
  candVotesTotalPres,
  votosValidos,
  votosEmitidos,
  pctSobreValidos,
  participacion,
  type ChamberYearResult,
  type CircunscripcionResult,
  type PartyResult,
  type PresidentialRoundResult,
  type PresidentialRegionResult,
} from "@/data/elecciones";
import {
  ProvinceMap,
  NON_MAP_CIRCUNSCRIPCIONES,
} from "@/data/CostaEstrellaMap";
import {
  PARTY_LOGOS,
  findCandidatePhoto,
  findCoalitionAsset,
} from "@/data/electionAssets";
import { getOrderedCoordinates, getSeatRadius } from "@/data/hemiciclo";

// ─────────────────────────── Tipos ───────────────────────────
type Section = "legislativas" | "presidencial";
type Chamber = "sen" | "cam";
type VoteSeatMode = "votos" | "escanos";
type SenadoSubTab = "nac" | "prov";
type CamaraSubTab = "terr" | "ind";
type LegMainTab = "partidos" | "circ";
type PresMainTab = "candidaturas" | "regiones";

// ─────────────────────────── Helpers ───────────────────────────
function partyColor(sigla: string): string {
  return PARTY_COLORS[sigla] || OTHER_PARTY_COLORS[sigla] || "#94a3b8";
}
function partyName(sigla: string): string {
  return (
    PARTIES.find((p) => p.sigla === sigla)?.name ||
    OTHER_PARTY_NAMES[sigla] ||
    sigla
  );
}
function orderIdx(sigla: string): number {
  const i = PARTY_ORDER.indexOf(sigla);
  return i === -1 ? 999 : i;
}
function winnerOf(parties: PartyResult[]): PartyResult | null {
  if (!parties.length) return null;
  return [...parties].sort((a, b) => b.votes - a.votes)[0];
}
function normalizeSearch(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// ─────────────────────────── Insignia de partido ───────────────────────────
function PartyBadge({ sigla, size = 22 }: { sigla: string; size?: number }) {
  const logo = PARTY_LOGOS[sigla];
  const bg = partyColor(sigla);
  const fg = contrastText(bg);
  if (logo) {
    return (
      <img
        src={logo}
        alt={sigla}
        title={partyName(sigla)}
        style={{ width: size, height: size }}
        className="rounded-md object-contain bg-white ring-1 ring-border flex-shrink-0"
      />
    );
  }
  return (
    <span
      className="inline-flex items-center justify-center rounded text-[11px] font-bold flex-shrink-0"
      style={{
        height: size,
        minWidth: size * 1.6,
        padding: "0 6px",
        backgroundColor: bg,
        color: fg,
      }}
    >
      {sigla}
    </span>
  );
}

// ─────────────────────────── Hemiciclo ───────────────────────────
const CX = 250,
  CY = 255;

function buildNationalSeats(parties: PartyResult[]) {
  const ordered = [...parties]
    .filter((p) => p.seats > 0)
    .sort((a, b) => orderIdx(a.party) - orderIdx(b.party));
  const flat = ordered.flatMap((p) =>
    Array.from({ length: p.seats }, () => ({
      sigla: p.party,
      color: partyColor(p.party),
    })),
  );
  const coords = getOrderedCoordinates(flat.length, CX, CY);
  return flat.map((s, i) => ({
    ...s,
    id: `s-${i}`,
    x: coords[i]?.x ?? 0,
    y: coords[i]?.y ?? 0,
  }));
}

function Hemiciclo({ result }: { result: ChamberYearResult }) {
  const logoClipId = useId();
  const seats = useMemo(() => buildNationalSeats(result.parties), [result]);
  const circleR = useMemo(() => getSeatRadius(seats.length), [seats.length]);
  const [hover, setHover] = useState<{ sigla: string } | null>(null);
  const hoverParty = hover ? result.parties.find((p) => p.party === hover.sigla) : null;
  const hoverColor = hover ? partyColor(hover.sigla) : "currentColor";
  return (
    <div className="relative">
      <svg viewBox="0 0 500 300" className="w-full max-w-md mx-auto block">
        {seats.map((s) => (
          <circle
            key={s.id}
            cx={s.x.toFixed(1)}
            cy={s.y.toFixed(1)}
            r={hover?.sigla === s.sigla ? circleR + 0.8 : circleR}
            fill={s.color}
            opacity={hover && hover.sigla !== s.sigla ? 0.22 : 1}
            style={{ cursor: "pointer", transition: "opacity 0.15s" }}
            onMouseEnter={() => setHover({ sigla: s.sigla })}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        {hover && hoverParty ? (
          <>
            <defs>
              <clipPath id={`${logoClipId}-logo`}>
                <rect x={CX - 22} y={CY - 73} width="44" height="44" rx="9" ry="9" />
              </clipPath>
            </defs>
            {PARTY_LOGOS[hover.sigla] && (
              <>
                <rect
                  x={CX - 22} y={CY - 73} width="44" height="44" rx="9" ry="9"
                  fill="white" stroke="currentColor" strokeOpacity="0.12"
                  style={{ pointerEvents: "none" }}
                />
                <image
                  href={PARTY_LOGOS[hover.sigla]}
                  x={CX - 22}
                  y={CY - 73}
                  width="44"
                  height="44"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#${logoClipId}-logo)`}
                  style={{ pointerEvents: "none" }}
                />
              </>
            )}
            <text
              x={CX} y={CY - 17}
              textAnchor="middle" fontSize="7.5"
              className="font-sans font-semibold uppercase tracking-wide"
              fill={hoverColor} style={{ pointerEvents: "none", letterSpacing: "0.02em" }}
            >
              {partyName(hover.sigla)}
            </text>
            <text
              x={CX} y={CY}
              textAnchor="middle" fontSize="18"
              className="font-sans font-extrabold tabular-nums"
              fill={hoverColor} style={{ pointerEvents: "none" }}
            >
              {hoverParty.seats}
            </text>
          </>
        ) : (
          <text x={CX} y={CY - 10} textAnchor="middle" fontSize="11" className="font-sans fill-current" opacity="0.4">
            {result.totalSeats} escaños
          </text>
        )}
      </svg>
      <p className="text-center text-xs text-muted-foreground mt-1 min-h-4">
        {hover
          ? `${partyName(hover.sigla)} · ${hoverParty?.seats ?? ""} escaños`
          : "Distribución de escaños"}
      </p>
    </div>
  );
}

// ─────────────────────────── Donut de votos ───────────────────────────
function PartyDonut({
  parties,
  validos,
  centerLabel,
}: {
  parties: PartyResult[];
  validos: number;
  centerLabel: string;
}) {
  const logoClipId = useId();
  const R = 78, STROKE = 30, C = 2 * Math.PI * R;
  const ordered = [...parties].filter((p) => p.votes > 0).sort((a, b) => b.votes - a.votes);
  const candTotal = ordered.reduce((s, p) => s + p.votes, 0);
  const blanco = validos - candTotal;
  const [hover, setHover] = useState<string | null>(null);
  let offset = 0;

  // Si el nombre de algún partido no cabe en el centro de la dona, se usa el
  // acrónimo para TODOS (nunca se mezcla nombre completo con siglas).
  const NAME_MAX_CHARS = 16;
  const useAcronym = useMemo(
    () => ordered.some((p) => partyName(p.party).length > NAME_MAX_CHARS),
    [ordered],
  );

  const hoverParty = hover ? ordered.find((p) => p.party === hover) : null;
  const hoverColor = hover ? partyColor(hover) : "currentColor";
  const hoverPct = hoverParty
    ? pctSobreValidos(hoverParty.votes, candTotal, blanco)
    : 0;
  const hoverLabel = hover ? (useAcronym ? hover : partyName(hover)) : "";

  return (
    <div className="relative flex flex-col items-center justify-center h-full min-h-[260px]">
      <svg viewBox="0 0 220 220" className="w-full max-w-[280px] mx-auto block">
        <circle cx={110} cy={110} r={R} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth={STROKE} />
        <g transform="rotate(-90 110 110)">
          {ordered.map((p) => {
            const frac = p.votes / validos;
            const dash = frac * C;
            const el = (
              <circle
                key={p.party}
                cx={110} cy={110} r={R}
                fill="none"
                stroke={partyColor(p.party)}
                strokeWidth={hover === p.party ? STROKE + 3 : STROKE}
                strokeDasharray={`${dash.toFixed(2)} ${(C - dash).toFixed(2)}`}
                strokeDashoffset={(-offset).toFixed(2)}
                opacity={hover && hover !== p.party ? 0.35 : 1}
                style={{ cursor: "pointer", transition: "stroke-width 0.15s, opacity 0.15s" }}
                onMouseEnter={() => setHover(p.party)}
                onMouseLeave={() => setHover(null)}
              />
            );
            offset += dash;
            return el;
          })}
        </g>
        {hover && hoverParty ? (
          <>
            <defs>
              <clipPath id={`${logoClipId}-logo`}>
                <rect x={110 - 12} y={110 - 39} width="24" height="24" rx="6" ry="6" />
              </clipPath>
            </defs>
            {PARTY_LOGOS[hover] && (
              <>
                <rect
                  x={110 - 12} y={110 - 39} width="24" height="24" rx="6" ry="6"
                  fill="white" stroke="currentColor" strokeOpacity="0.12"
                  style={{ pointerEvents: "none" }}
                />
                <image
                  href={PARTY_LOGOS[hover]}
                  x={110 - 12} y={110 - 39}
                  width="24" height="24"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#${logoClipId}-logo)`}
                  style={{ pointerEvents: "none" }}
                />
              </>
            )}
            <text
              x="110" y={110 - 6}
              textAnchor="middle" fontSize="8.5"
              className="font-sans font-semibold uppercase tracking-wide"
              fill={hoverColor} style={{ pointerEvents: "none", letterSpacing: "0.02em" }}
            >
              {hoverLabel}
            </text>
            <text
              x="110" y={110 + 13}
              textAnchor="middle" fontSize="18"
              className="font-sans font-extrabold tabular-nums"
              fill={hoverColor} style={{ pointerEvents: "none" }}
            >
              {hoverPct.toFixed(1)}%
            </text>
            <text
              x="110" y={110 + 29}
              textAnchor="middle" fontSize="8.5"
              className="font-sans tabular-nums fill-current"
              opacity="0.5" style={{ pointerEvents: "none" }}
            >
              {fmt(hoverParty.votes)} votos
            </text>
          </>
        ) : (
          <>
            <text x="110" y="107" textAnchor="middle" fontSize="20" className="font-sans font-extrabold fill-current">
              {fmt(validos)}
            </text>
            <text x="110" y="125" textAnchor="middle" fontSize="9.5" className="font-sans fill-current" opacity="0.5">
              {centerLabel}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

// ─────────────────────────── Tarjetas de estadísticas (con barra de participación) ───────────────────────────
function StatCards({
  censo,
  candTotal,
  blanco,
  nulo,
}: {
  censo: number;
  candTotal: number;
  blanco: number;
  nulo: number;
}) {
  const validos = votosValidos(candTotal, blanco);
  const emitidos = votosEmitidos(candTotal, blanco, nulo);
  const part = participacion(emitidos, censo);
  const blancoPct = pctSobreValidos(blanco, candTotal, blanco);
  const nuloPct = emitidos > 0 ? (nulo / emitidos) * 100 : 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
      <div className="bg-card border border-border rounded-xl p-3 text-center">
        <p className="text-base font-bold tabular-nums">{fmt(censo)}</p>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mt-0.5">
          Censo electoral
        </p>
      </div>
      <div className="bg-card border border-border rounded-xl p-3 text-center">
        <p className="text-base font-bold tabular-nums text-primary">
          {fmt(validos)}
        </p>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mt-0.5">
          Votos válidos
        </p>
      </div>
      {/* Blank: pct, count (above label), label */}
      <div className="bg-card border border-border rounded-xl p-3 text-center">
        <p className="text-base font-bold tabular-nums">
          {blancoPct.toFixed(2)}%
        </p>
        <p className="text-[11px] tabular-nums text-foreground font-semibold mt-0.5">{fmt(blanco)}</p>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mt-0.5">
          Votos en blanco
        </p>
      </div>
      {/* Null: pct, count (above label), label */}
      <div className="bg-card border border-border rounded-xl p-3 text-center">
        <p className="text-base font-bold tabular-nums">
          {nuloPct.toFixed(2)}%
        </p>
        <p className="text-[11px] tabular-nums text-foreground font-semibold mt-0.5">{fmt(nulo)}</p>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mt-0.5">
          Votos nulos
        </p>
      </div>
      {/* Participation with visual bar */}
      <div className="bg-card border border-border rounded-xl p-3 col-span-2 sm:col-span-3 lg:col-span-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            Participación
          </p>
          <p className="text-base font-bold tabular-nums">{part.toFixed(1)}%</p>
        </div>
        <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min(part, 100)}%`,
              backgroundColor: "hsl(var(--primary))",
            }}
          />
        </div>
        <p className="text-[10px] text-muted-foreground mt-1 tabular-nums">
          {fmt(emitidos)} de {fmt(censo)}
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────── Lista ranking (votos o escaños) ───────────────────────────
// Barras calculadas sobre el total de votos válidos (no sobre el partido más votado).
function RankedPartyList({
  parties,
  mode,
  candTotal,
  blanco,
}: {
  parties: PartyResult[];
  mode: VoteSeatMode;
  candTotal: number;
  blanco: number;
}) {
  const totalSeats = useMemo(
    () => parties.reduce((s, p) => s + p.seats, 0),
    [parties],
  );
  const validos = votosValidos(candTotal, blanco);

  const sorted = useMemo(() => {
    const filtered = parties.filter((p) =>
      mode === "votos" ? p.votes > 0 : p.seats > 0,
    );
    return filtered.sort((a, b) =>
      mode === "votos" ? b.votes - a.votes : b.seats - a.seats,
    );
  }, [parties, mode]);

  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground mb-2">
        {mode === "votos" ? "Votos por partido" : "Escaños obtenidos"}
      </p>
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
        {sorted.map((p) => {
          const value = mode === "votos" ? p.votes : p.seats;
          const pct =
            mode === "votos"
              ? pctSobreValidos(p.votes, candTotal, blanco)
              : totalSeats
                ? (p.seats / totalSeats) * 100
                : 0;
          // Bar over 100% of valid votes / total seats
          const barPct =
            mode === "votos"
              ? (p.votes / Math.max(1, validos)) * 100
              : (p.seats / Math.max(1, totalSeats)) * 100;

          return (
            <div key={p.party} className="flex items-center gap-2">
              <PartyBadge sigla={p.party} size={20} />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-xs mb-0.5 gap-2">
                  <span className="truncate font-medium">
                    {partyName(p.party)}
                  </span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="tabular-nums text-muted-foreground">
                      {mode === "votos" ? fmt(p.votes) : `${p.seats} esc.`}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${barPct}%`,
                      backgroundColor: partyColor(p.party),
                    }}
                  />
                </div>
              </div>
              <span className="text-xs tabular-nums text-muted-foreground w-11 text-right flex-shrink-0">
                {pct.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────── Panel nacional con toggle Votos / Escaños ───────────────────────────
function NationalResultPanel({ result }: { result: ChamberYearResult }) {
  const [mode, setMode] = useState<VoteSeatMode>("votos");
  const candTotal = candVotesTotal(result.parties);
  const validos = votosValidos(candTotal, result.blanco);

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <p className="text-sm font-medium text-muted-foreground">
          {mode === "votos"
            ? "Votos por partido (s/válidos)"
            : "Escaños obtenidos"}
        </p>
        <div className="flex rounded-lg border border-border overflow-hidden text-xs flex-shrink-0">
          {(
            [
              ["votos", "Votos"],
              ["escanos", "Escaños"],
            ] as [VoteSeatMode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3.5 py-1.5 font-medium transition-all ${mode === m ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-6 items-center">
        {mode === "votos" ? (
          <PartyDonut parties={result.parties} validos={validos} centerLabel="votos válidos" />
        ) : (
          <Hemiciclo result={result} />
        )}
        <RankedPartyList
          parties={result.parties}
          mode={mode}
          candTotal={candTotal}
          blanco={result.blanco}
        />
      </div>
    </div>
  );
}

// ─────────────────────────── Tipos para vista territorial ───────────────────────────
interface TerritorialEntry {
  name: string;
  censo: number;
  votes: number;
  pct: number;
  seats?: number;
  color: string;
  // Legislativo
  winnerSigla?: string;
  // Presidencial
  coalicionLabel?: string;
  coalicionLogo?: string;
  presidente?: string;
  vicepresidente?: string;
  photoPresidente?: string;
  photoVice?: string;
}

interface TerritorialGroup {
  key: string;
  title: string;
  subtitle?: string;
  mappable: boolean;
  entries: TerritorialEntry[];
}

// ─────────────────────────── Builders de grupos territoriales ───────────────────────────
function buildLegislativeGroups(
  chamber: Chamber,
  result: ChamberYearResult,
): TerritorialGroup[] {
  const entries = Object.entries(result.circunscripciones);

  function toEntry([name, c]: [
    string,
    CircunscripcionResult,
  ]): TerritorialEntry {
    const winner = winnerOf(c.parties);
    const cTotal = candVotesTotal(c.parties);
    const seatSum = c.parties.reduce((s, p) => s + p.seats, 0);
    const color = winner ? partyColor(winner.party) : "#94a3b8";
    return {
      name,
      censo: c.censo,
      votes: winner ? winner.votes : 0,
      pct: winner ? pctSobreValidos(winner.votes, cTotal, c.blanco) : 0,
      seats: seatSum,
      color,
      winnerSigla: winner?.party,
    };
  }

  if (chamber === "sen") {
    const provincial = entries
      .filter(([name]) => name !== "Circ. Nacional")
      .map(toEntry);
    const nacional = entries
      .filter(([name]) => name === "Circ. Nacional")
      .map(toEntry);
    return [
      {
        key: "prov",
        title: "Circunscripciones provinciales",
        subtitle: "3 escaños por provincia",
        mappable: true,
        entries: provincial,
      },
      {
        key: "nac",
        title: "Circunscripción Nacional",
        subtitle: "Escaños asignados en papeleta nacional única",
        mappable: false,
        entries: nacional,
      },
    ];
  }

  const provincial = entries
    .filter(([name]) => !NON_MAP_CIRCUNSCRIPCIONES.has(name))
    .map(toEntry);
  const internacional = entries
    .filter(([name]) => name === "Internacional")
    .map(toEntry);
  const indigena = entries.filter(([name]) => name === "Indígena").map(toEntry);
  return [
    {
      key: "prov",
      title: "Circunscripciones territoriales",
      subtitle: "Provincias + Reunión (D.C.)",
      mappable: true,
      entries: provincial,
    },
    {
      key: "ext",
      title: "Internacional",
      mappable: false,
      entries: internacional,
    },
    { key: "ind", title: "Indígena", mappable: false, entries: indigena },
  ];
}

function buildPresidentialGroups(
  result: PresidentialRoundResult,
): TerritorialGroup[] {
  const entries = Object.entries(result.regiones);

  function toEntry([name, d]: [
    string,
    PresidentialRegionResult,
  ]): TerritorialEntry {
    const winner = [...d.candidatos].sort((a, b) => b.votes - a.votes)[0];
    const cTotal = d.candidatos.reduce((s, c) => s + c.votes, 0);
    const parsed = winner
      ? parseCoalicion(winner.coalicion)
      : { label: "", siglas: [] as string[] };
    const coalAsset = parsed.label
      ? findCoalitionAsset(parsed.label)
      : undefined;
    const color =
      coalAsset?.color ??
      (parsed.siglas.length ? partyColor(parsed.siglas[0]) : "#94a3b8");
    const { presidente, vicepresidente } = winner
      ? parseCandidatura(winner.candidatura)
      : { presidente: "", vicepresidente: "" };
    return {
      name,
      censo: d.censo,
      votes: winner ? winner.votes : 0,
      pct: winner ? pctSobreValidos(winner.votes, cTotal, d.blanco) : 0,
      color,
      coalicionLabel: parsed.label,
      coalicionLogo: coalAsset?.logo,
      presidente,
      vicepresidente,
      photoPresidente: presidente ? findCandidatePhoto(presidente) : undefined,
      photoVice: vicepresidente
        ? findCandidatePhoto(vicepresidente)
        : undefined,
    };
  }

  const geo = entries.filter(([name]) => name !== "Internacional").map(toEntry);
  const intl = entries
    .filter(([name]) => name === "Internacional")
    .map(toEntry);
  return [
    { key: "geo", title: "Provincias", mappable: true, entries: geo },
    { key: "ext", title: "Internacional", mappable: false, entries: intl },
  ];
}

// ─────────────────────────── Tarjeta territorial (legislativa) ───────────────────────────
function LegTerritorialCard({
  e,
  isHovered,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: {
  e: TerritorialEntry;
  isHovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick?: () => void;
}) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      className={`rounded-lg border p-3 transition-all ${
        onClick ? "cursor-pointer" : "cursor-default"
      } ${isHovered ? "border-primary bg-primary/5" : "border-border"}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold">{e.name}</span>
        <span className="text-[11px] text-muted-foreground tabular-nums">Censo {fmt(e.censo)}</span>
      </div>
      {e.winnerSigla ? (
        <>
          <div className="flex items-center gap-2 mb-1.5">
            <PartyBadge sigla={e.winnerSigla} size={30} />
            <span className="text-xs font-semibold flex-1 min-w-0 truncate">{partyName(e.winnerSigla)}</span>
            <div className="text-right flex-shrink-0">
              <p className="text-sm font-bold tabular-nums">{fmt(e.votes)}</p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                {e.pct.toFixed(1)}%{e.seats !== undefined ? ` · ${e.seats} esc.` : ""}
              </p>
            </div>
          </div>

          {/* Barra de porcentaje añadida */}
          <div className="h-1 rounded-full bg-muted overflow-hidden mt-1">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${e.pct}%`, backgroundColor: e.color }}
            />
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Sin datos</span>
        </div>
      )}
      {onClick && (
        <div className="flex justify-end mt-1.5">
          <span className="text-[10px] text-primary flex items-center gap-0.5">
            Ver detalle <ChevronRight size={10} />
          </span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── Tarjeta territorial (presidencial) ───────────────────────────
function PresTerritorialCard({
  e,
  isHovered,
  onMouseEnter,
  onMouseLeave,
  onClick,
}: {
  e: TerritorialEntry;
  isHovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick?: () => void;
}) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      className={`rounded-lg border p-3 transition-all ${
        onClick ? "cursor-pointer" : "cursor-default"
      } ${isHovered ? "border-primary bg-primary/5" : "border-border"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold">{e.name}</span>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-muted-foreground tabular-nums">
            Censo {fmt(e.censo)}
          </span>
          {onClick && (
            <ChevronRight size={12} className="text-primary flex-shrink-0" />
          )}
        </div>
      </div>

      {e.coalicionLabel ? (
        <>
          {/* Coalition + votes */}
          <div className="flex items-center gap-2 mb-1.5">
            {e.coalicionLogo ? (
              <img
                src={e.coalicionLogo}
                alt={e.coalicionLabel}
                className="w-7 h-7 rounded-md object-contain bg-white/10 flex-shrink-0"
              />
            ) : (
              <div
                className="w-7 h-7 rounded-md flex-shrink-0"
                style={{ backgroundColor: e.color }}
              />
            )}
            <span className="text-xs font-bold flex-1 min-w-0 truncate">
              {e.coalicionLabel}
            </span>
            <div className="text-right flex-shrink-0">
              <p className="text-sm font-bold tabular-nums">{fmt(e.votes)}</p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                {e.pct.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Bar over 100% */}
          <div className="h-1 rounded-full bg-muted overflow-hidden mb-2">
            <div
              className="h-full rounded-full"
              style={{ width: `${e.pct}%`, backgroundColor: e.color }}
            />
          </div>

          {/* Candidate photos + names */}
          {e.presidente && (
            <div className="flex items-center gap-2">
              <div className="flex flex-shrink-0">
                {e.photoPresidente ? (
                  <img
                    src={e.photoPresidente}
                    alt={e.presidente}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold ring-2 ring-background"
                    style={{
                      backgroundColor: e.color,
                      color: contrastText(e.color),
                    }}
                  >
                    {e.presidente
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </div>
                )}
                {e.photoVice ? (
                  <img
                    src={e.photoVice}
                    alt={e.vicepresidente}
                    className="w-5 h-5 rounded-full object-cover -ml-2 mt-2"
                  />
                ) : e.vicepresidente ? (
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold ring-2 ring-background -ml-2 mt-2"
                    style={{
                      backgroundColor: e.color,
                      color: contrastText(e.color),
                    }}
                  >
                    {e.vicepresidente
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </div>
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-medium truncate">
                  Pte. {e.presidente}
                </p>
                {e.vicepresidente && (
                  <p className="text-[10px] text-muted-foreground truncate">
                    Vpte. {e.vicepresidente}
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <span className="text-xs text-muted-foreground">Sin datos</span>
      )}
    </div>
  );
}

// ─────────────────────────── Vista territorial (mapa + búsqueda + lista) ───────────────────────────
function TerritorialMapView({
  groups,
  isPresidential = false,
  onSelectCirc,
}: {
  groups: TerritorialGroup[];
  isPresidential?: boolean;
  onSelectCirc?: (name: string) => void;
}) {
  const visible = useMemo(
    () => groups.filter((g) => g.entries.length > 0),
    [groups],
  );
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);

  const activeIdx = Math.min(tab, Math.max(visible.length - 1, 0));
  const group = visible[activeIdx];

  if (!group) return null;

  const filtered = group.entries.filter((e) =>
    normalizeSearch(e.name).includes(normalizeSearch(search)),
  );
  // Provinces with data: use their color; provinces with no data: slate-700 for dark-mode visibility
  const colorFor = (name: string) =>
    group.entries.find((e) => e.name === name)?.color ?? "#334155";

  function handleTab(i: number) {
    setTab(i);
    setSearch("");
    setHovered(null);
  }

  const CardComponent = isPresidential
    ? PresTerritorialCard
    : LegTerritorialCard;

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden mt-4">
      <div className="flex items-center justify-between px-3 pt-3">
        <p className="text-sm font-medium text-muted-foreground">
          Resultados por circunscripción
        </p>
      </div>
      {visible.length > 1 && (
        <div className="flex gap-1 px-3 pt-2 border-b border-border">
          {visible.map((g, i) => (
            <button
              key={g.key}
              onClick={() => handleTab(i)}
              className={`px-3 py-1.5 text-xs font-medium border-b-2 -mb-px transition-all ${
                i === activeIdx
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {g.title}
            </button>
          ))}
        </div>
      )}

      <div className="p-4">
        {group.subtitle && (
          <p className="text-xs text-muted-foreground mb-3">{group.subtitle}</p>
        )}

        {group.mappable ? (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-muted/10 rounded-lg p-2 flex items-center justify-center">
              <ProvinceMap
                colorFor={colorFor}
                hovered={hovered}
                onHover={setHovered}
                onSelect={(name) => {
                  setHovered(name);
                  if (
                    onSelectCirc &&
                    group.entries.some((e) => e.name === name)
                  ) {
                    onSelectCirc(name);
                  }
                }}
                className="w-full h-auto max-h-[440px]"
              />
            </div>
            <div>
              <div className="relative mb-2">
                <Search
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar circunscripción…"
                  className="w-full text-sm rounded-lg border border-border bg-transparent pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
                {filtered.map((e) => (
                  <CardComponent
                    key={e.name}
                    e={e}
                    isHovered={hovered === e.name}
                    onMouseEnter={() => setHovered(e.name)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={
                      onSelectCirc ? () => onSelectCirc(e.name) : undefined
                    }
                  />
                ))}
                {!filtered.length && (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    Sin resultados para "{search}"
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {group.entries.map((e) => (
              <CardComponent
                key={e.name}
                e={e}
                isHovered={hovered === e.name}
                onMouseEnter={() => setHovered(e.name)}
                onMouseLeave={() => setHovered(null)}
                onClick={onSelectCirc ? () => onSelectCirc(e.name) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────── Avatar de candidato ───────────────────────────
function CandidateAvatar({
  name,
  color,
  size,
  photo,
}: {
  name: string;
  color: string;
  size: number;
  photo?: string;
}) {
  const initials = name
    .split(" ")
    .filter((w) => w.length > 1)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        title={name}
        style={{ width: size, height: size }}
        className="rounded-full object-cover shadow-md flex-shrink-0"
      />
    );
  }
  return (
    <div
      className="rounded-full flex items-center justify-center font-black shadow-md flex-shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        color: contrastText(color),
        fontSize: size * 0.34,
      }}
      title={name}
    >
      {initials}
    </div>
  );
}

// ─────────────────────────── Tarjeta de candidatura presidencial ───────────────────────────
// Barra calculada sobre el porcentaje de votos válidos (100%), no sobre el candidato más votado.
function CandidateCard({
  candidatura,
  coalicion,
  votes,
  candTotal,
  blanco,
  isWinner,
  badge,
}: {
  candidatura: string;
  coalicion: string;
  votes: number;
  candTotal: number;
  blanco: number;
  isWinner: boolean;
  badge?: "elected" | "runoff";
}) {
  const { presidente, vicepresidente } = parseCandidatura(candidatura);
  const { label: coalLabel, siglas } = parseCoalicion(coalicion);
  const coalAsset = findCoalitionAsset(coalLabel);
  const color =
    coalAsset?.color ?? (siglas.length ? partyColor(siglas[0]) : "#64748b");
  const votePct = pctSobreValidos(votes, candTotal, blanco);
  // Bar height proportional to % of valid votes (100% base)
  const barPct = Math.max(4, votePct);
  const presFoto = findCandidatePhoto(presidente);
  const vpFoto = findCandidatePhoto(vicepresidente);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center text-center px-2 py-4 rounded-2xl border transition-all ${isWinner ? "border-primary/40 bg-primary/5" : "border-border bg-card"}`}
    >
      <p className="text-lg md:text-xl font-black tabular-nums leading-tight">
        {fmt(votes)}
      </p>
      <p className="text-[11px] font-semibold text-muted-foreground -mt-0.5">
        {votePct.toFixed(2)} %
      </p>

      <div
        className="relative w-full flex justify-center items-end mt-3"
        style={{ height: 132 }}
      >
        <div
          className="w-16 md:w-20 rounded-t-xl transition-all"
          style={{ height: `${barPct}%`, backgroundColor: color }}
        />
        <div className="absolute bottom-0 flex items-end -space-x-7">
          <CandidateAvatar
            name={presidente}
            color={color}
            size={68}
            photo={presFoto}
          />
          <CandidateAvatar
            name={vicepresidente}
            color={color}
            size={50}
            photo={vpFoto}
          />
        </div>
      </div>

      <p className="mt-3 text-sm font-bold leading-tight">{presidente}</p>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
        Presidencia
      </p>
      <p className="mt-1.5 text-xs font-semibold leading-tight">
        {vicepresidente}
      </p>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
        Vicepresidencia
      </p>

      <div
        className="mt-3 flex items-center gap-2 max-w-full px-2.5 py-1.5 rounded-full text-[10px] font-bold leading-tight"
        style={{ backgroundColor: color, color: contrastText(color) }}
        title={coalicion}
      >
        {coalAsset?.logo && (
          <img
            src={coalAsset.logo}
            alt=""
            className="w-6 h-6 rounded-full object-contain bg-white/85 flex-shrink-0"
          />
        )}
        <span className="truncate">{coalLabel}</span>
      </div>

      {badge === "elected" && (
        <div className="mt-2.5 flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-400 text-[9px] font-extrabold uppercase tracking-widest">
          🏆 Presidente Electo
        </div>
      )}
      {badge === "runoff" && (
        <div className="mt-2.5 flex items-center justify-center gap-1 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-400 text-[9px] font-extrabold uppercase tracking-widest">
          → 2.ª Vuelta
        </div>
      )}
    </motion.div>
  );
}

// ─────────────────────────── Detalle de circunscripción legislativa ───────────────────────────
function LegCircDetail({
  result,
  circName,
  onBack,
}: {
  result: ChamberYearResult;
  circName: string;
  onBack: () => void;
}) {
  const circResult = useMemo(
    () => circToYearResult(result, circName),
    [result, circName],
  );
  if (!circResult) return null;
  const candTotal = candVotesTotal(circResult.parties);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2 }}
    >
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >
        <ArrowLeft size={14} />
        Volver a circunscripciones
      </button>
      <div className="mb-4">
        <h3 className="text-lg font-bold">{circName}</h3>
        <p className="text-xs text-muted-foreground">{result.turno}</p>
      </div>

      <StatCards
        censo={circResult.censoNacional}
        candTotal={candTotal}
        blanco={circResult.blanco}
        nulo={circResult.nulo}
      />
      <NationalResultPanel result={circResult} />
    </motion.div>
  );
}

// ─────────────────────────── Detalle de región presidencial ───────────────────────────
function PresRegionDetail({
  result,
  regionName,
  onBack,
}: {
  result: PresidentialRoundResult;
  regionName: string;
  onBack: () => void;
}) {
  const region = result.regiones[regionName];
  if (!region) return null;

  const candTotal = useMemo(
    () => region.candidatos.reduce((s, c) => s + c.votes, 0),
    [region],
  );
  const ordered = useMemo(
    () => [...region.candidatos].sort((a, b) => b.votes - a.votes),
    [region],
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2 }}
    >
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
      >
        <ArrowLeft size={14} />
        Volver a circunscripciones
      </button>
      <div className="mb-4">
        <h3 className="text-lg font-bold">{regionName}</h3>
        <p className="text-xs text-muted-foreground">{result.label}</p>
      </div>

      <StatCards
        censo={region.censo}
        candTotal={candTotal}
        blanco={region.blanco}
        nulo={region.nulo}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {ordered.map((c, i) => (
          <CandidateCard
            key={c.candidatura}
            candidatura={c.candidatura}
            coalicion={c.coalicion}
            votes={c.votes}
            candTotal={candTotal}
            blanco={region.blanco}
            isWinner={i === 0}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ─────────────────────────── Ronda presidencial ───────────────────────────
function PresidentialRound({ result }: { result: PresidentialRoundResult }) {
  const [mainTab, setMainTab] = useState<PresMainTab>("candidaturas");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const candTotal = candVotesTotalPres(result.candidatos);
  const ordered = useMemo(
    () => [...result.candidatos].sort((a, b) => b.votes - a.votes),
    [result],
  );
  const groups = useMemo(() => buildPresidentialGroups(result), [result]);

  // Determinar si hay ganador con mayoría absoluta (>50 % de válidos)
  const topVotePct = useMemo(
    () => ordered.length > 0 ? pctSobreValidos(ordered[0].votes, candTotal, result.blanco) : 0,
    [ordered, candTotal, result.blanco],
  );
  const hasOutrightWinner = topVotePct > 50;

  function handleTabChange(t: PresMainTab) {
    setMainTab(t);
    setSelectedRegion(null);
  }

  return (
    <div>
      {/* Tab selector */}
      <div className="flex rounded-lg border border-border overflow-hidden w-fit mb-5">
        {(
          [
            ["candidaturas", "Candidaturas"],
            ["regiones", "Circunscripciones"],
          ] as [PresMainTab, string][]
        ).map(([t, label]) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-1.5 text-sm transition-all ${mainTab === t ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {mainTab === "candidaturas" ? (
          <motion.div
            key="cands"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <StatCards
              censo={result.censoNacional}
              candTotal={candTotal}
              blanco={result.blanco}
              nulo={result.nulo}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {ordered.map((c, i) => (
                <CandidateCard
                  key={c.candidatura}
                  candidatura={c.candidatura}
                  coalicion={c.coalicion}
                  votes={c.votes}
                  candTotal={candTotal}
                  blanco={result.blanco}
                  isWinner={hasOutrightWinner && i === 0}
                  badge={
                    hasOutrightWinner && i === 0
                      ? "elected"
                      : !hasOutrightWinner && i < 2
                      ? "runoff"
                      : undefined
                  }
                />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="regs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AnimatePresence mode="wait">
              {selectedRegion ? (
                <PresRegionDetail
                  key={selectedRegion}
                  result={result}
                  regionName={selectedRegion}
                  onBack={() => setSelectedRegion(null)}
                />
              ) : (
                <motion.div
                  key="map"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <TerritorialMapView
                    groups={groups}
                    isPresidential={true}
                    onSelectCirc={setSelectedRegion}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────── Helpers para sub-agregados ───────────────────────────
function buildSubAggregate(
  result: ChamberYearResult,
  excludeKeys: string[],
): ChamberYearResult {
  const filtered = Object.entries(result.circunscripciones).filter(
    ([name]) => !excludeKeys.includes(name),
  );
  const partyMap = new Map<string, PartyResult>();
  let blanco = 0,
    nulo = 0,
    censo = 0;
  for (const [, circ] of filtered) {
    blanco += circ.blanco;
    nulo += circ.nulo;
    censo += circ.censo;
    for (const p of circ.parties) {
      const ex = partyMap.get(p.party);
      if (ex) {
        ex.votes += p.votes;
        ex.seats += p.seats;
      } else {
        partyMap.set(p.party, {
          party: p.party,
          votes: p.votes,
          seats: p.seats,
        });
      }
    }
  }
  const parties = Array.from(partyMap.values());
  return {
    turno: result.turno,
    censoNacional: censo,
    totalSeats: parties.reduce((s, p) => s + p.seats, 0),
    blanco,
    nulo,
    parties,
    circunscripciones: Object.fromEntries(filtered),
  };
}

function circToYearResult(
  result: ChamberYearResult,
  circName: string,
): ChamberYearResult | null {
  const circ = result.circunscripciones[circName];
  if (!circ) return null;
  return {
    turno: result.turno,
    censoNacional: circ.censo,
    totalSeats: circ.parties.reduce((s, p) => s + p.seats, 0),
    blanco: circ.blanco,
    nulo: circ.nulo,
    parties: circ.parties,
    circunscripciones: { [circName]: circ },
  };
}

// ─────────────────────────── Vista legislativa ───────────────────────────
function LegislativeView() {
  const [chamber, setChamber] = useState<Chamber>("sen");
  const activeYears = Object.keys(
    chamber === "sen" ? SENADO_RESULTS : CAMARA_RESULTS,
  ).sort();
  const [year, setYear] = useState(activeYears[activeYears.length - 1]);
  const [senadoTab, setSenadoTab] = useState<SenadoSubTab>("nac");
  const [camaraTab, setCamaraTab] = useState<CamaraSubTab>("terr");
  const [mainTab, setMainTab] = useState<LegMainTab>("partidos");
  const [selectedCirc, setSelectedCirc] = useState<string | null>(null);

  const data = chamber === "sen" ? SENADO_RESULTS : CAMARA_RESULTS;
  const currentYear = data[year] ? year : activeYears[activeYears.length - 1];
  const result = data[currentYear];

  const subResult = useMemo((): ChamberYearResult => {
    if (chamber === "sen") {
      if (senadoTab === "nac")
        return circToYearResult(result, "Circ. Nacional") ?? result;
      return buildSubAggregate(result, ["Circ. Nacional"]);
    } else {
      if (camaraTab === "ind")
        return circToYearResult(result, "Indígena") ?? result;
      return buildSubAggregate(result, ["Indígena"]);
    }
  }, [chamber, senadoTab, camaraTab, result]);

  const groups = useMemo(
    () => buildLegislativeGroups(chamber, subResult),
    [chamber, subResult],
  );

  function handleChamber(c: Chamber) {
    setChamber(c);
    const ys = Object.keys(
      c === "sen" ? SENADO_RESULTS : CAMARA_RESULTS,
    ).sort();
    setYear(ys[ys.length - 1]);
    setSelectedCirc(null);
  }

  function handleSubTab() {
    setSelectedCirc(null);
  }

  function handleMainTab(t: LegMainTab) {
    setMainTab(t);
    setSelectedCirc(null);
  }

  const candTotal = candVotesTotal(subResult.parties);
  const isNacSenado = chamber === "sen" && senadoTab === "nac";

  const censoNote = isNacSenado
    ? " · Circ. Nacional (papeleta única)"
    : chamber === "sen" && senadoTab === "prov"
      ? " · Agregado circ. provinciales"
      : chamber === "cam" && camaraTab === "ind"
        ? " · Circ. Indígena"
        : "";

  return (
    <div>
      {/* Controls row */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center mb-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Cámara / Senado */}
          {(
            [
              ["sen", "Senado"],
              ["cam", "Cámara"],
            ] as [Chamber, string][]
          ).map(([c, label]) => (
            <button
              key={c}
              onClick={() => handleChamber(c)}
              className={`px-4 py-1.5 rounded-lg text-sm border transition-all ${chamber === c ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}
            >
              {label}
            </button>
          ))}

          <div className="h-5 w-px bg-border mx-0.5" />

          {/* Sub-pestañas Senado */}
          {chamber === "sen" && (
            <>
              {(
                [
                  ["nac", "Circ. Nacional"],
                  ["prov", "Provincias"],
                ] as [SenadoSubTab, string][]
              ).map(([t, label]) => (
                <button
                  key={t}
                  onClick={() => {
                    setSenadoTab(t);
                    handleSubTab();
                    if (t === "nac") setMainTab("partidos"); // 1. Forza la pestaña 'partidos' si entra a Nacional
                  }}
                  className={`px-3 py-1 rounded-lg text-xs border transition-all ${senadoTab === t ? "bg-primary/15 text-primary border-primary/30 font-medium" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}
                >
                  {label}
                </button>
              ))}
            </>
          )}

          {/* Sub-pestañas Cámara */}
          {chamber === "cam" && (
            <>
              {(
                [
                  ["terr", "Territoriales"],
                  ["ind", "Circ. Indígena"],
                ] as [CamaraSubTab, string][]
              ).map(([t, label]) => (
                <button
                  key={t}
                  onClick={() => {
                    setCamaraTab(t);
                    handleSubTab();
                  }}
                  className={`px-3 py-1 rounded-lg text-xs border transition-all ${camaraTab === t ? "bg-primary/15 text-primary border-primary/30 font-medium" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}
                >
                  {label}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Selector de año */}
        <div className="flex rounded-lg border border-border overflow-hidden">
          {activeYears.map((y) => (
            <button
              key={y}
              onClick={() => {
                setYear(y);
                setSelectedCirc(null);
              }}
              className={`px-4 py-1.5 text-sm transition-all ${currentYear === y ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground mb-3">
        {result.turno} · Censo {fmt(subResult.censoNacional)}
        {censoNote}
      </p>

      {/* 2. Oculta las pestañas Partidos/Circunscripciones en la Circunscripción Nacional */}
      {!isNacSenado && (
        <div className="flex rounded-lg border border-border overflow-hidden w-fit mb-5">
          {(
            [
              ["partidos", "Partidos"],
              ["circ", "Circunscripciones"],
            ] as [LegMainTab, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              onClick={() => handleMainTab(t)}
              className={`px-4 py-1.5 text-sm transition-all ${mainTab === t ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${chamber}-${currentYear}-${chamber === "sen" ? senadoTab : camaraTab}-${mainTab}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {/* 3. Muestra directamente el panel de partidos/resultados cuando esté en Nacional */}
          {mainTab === "partidos" || isNacSenado ? (
            <>
              <StatCards
                censo={subResult.censoNacional}
                candTotal={candTotal}
                blanco={subResult.blanco}
                nulo={subResult.nulo}
              />
              <NationalResultPanel result={subResult} />
            </>
          ) : (
            /* Circunscripciones tab (Solo visible en Provincias o Territoriales) */
            <AnimatePresence mode="wait">
              {selectedCirc ? (
                <LegCircDetail
                  key={selectedCirc}
                  result={result}
                  circName={selectedCirc}
                  onBack={() => setSelectedCirc(null)}
                />
              ) : (
                <motion.div
                  key="map"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <TerritorialMapView
                    groups={groups}
                    isPresidential={false}
                    onSelectCirc={setSelectedCirc}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────── Componente principal ───────────────────────────
export default function Elecciones() {
  const [section, setSection] = useState<Section>("legislativas");
  const [round, setRound] =
    useState<keyof typeof PRESIDENCIAL_RESULTS>("segunda_2026");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <style>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: hsl(var(--border)) transparent;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: hsl(var(--border));
          border-radius: 9999px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background-color: hsl(var(--primary) / 0.5);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: hsl(var(--primary) / 0.7);
        }
      `}</style>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
          <Vote size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">Elecciones</h2>
          <p className="text-sm text-muted-foreground">
            Resultados históricos legislativos y presidenciales
          </p>
        </div>
      </div>

      <div className="flex rounded-lg border border-border overflow-hidden w-fit mb-6">
        {(
          [
            ["legislativas", "Legislativas", Landmark],
            ["presidencial", "Presidencial", Users2],
          ] as [Section, string, typeof Landmark][]
        ).map(([s, label, Icon]) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm transition-all ${section === s ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {section === "legislativas" ? (
          <motion.div
            key="leg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LegislativeView />
          </motion.div>
        ) : (
          <motion.div
            key="pres"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex rounded-lg border border-border overflow-hidden w-fit mb-6">
              {(
                Object.keys(
                  PRESIDENCIAL_RESULTS,
                ) as (keyof typeof PRESIDENCIAL_RESULTS)[]
              ).map((r) => (
                <button
                  key={r}
                  onClick={() => setRound(r)}
                  className={`px-4 py-1.5 text-sm transition-all ${round === r ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
                >
                  {PRESIDENCIAL_RESULTS[r].label}
                </button>
              ))}
            </div>
            <PresidentialRound result={PRESIDENCIAL_RESULTS[round]} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}