import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Vote, Landmark, Users2, Search } from "lucide-react";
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
import { ProvinceMap, NON_MAP_CIRCUNSCRIPCIONES } from "@/data/CostaEstrellaMap";
import {
  PARTY_LOGOS,
  findCandidatePhoto,
  findCoalitionAsset,
} from "@/data/electionAssets";

type Section = "legislativas" | "presidencial";
type Chamber = "sen" | "cam";
type VoteSeatMode = "votos" | "escanos";
type SenadoSubTab = "nac" | "prov";
type CamaraSubTab = "terr" | "ind";

function partyColor(sigla: string): string {
  return PARTY_COLORS[sigla] || OTHER_PARTY_COLORS[sigla] || "#94a3b8";
}
function partyName(sigla: string): string {
  return PARTIES.find((p) => p.sigla === sigla)?.name || OTHER_PARTY_NAMES[sigla] || sigla;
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

// ─────────────────────────── Insignia de partido (logo o iniciales) ───────────────────────────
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
      style={{ height: size, minWidth: size * 1.6, padding: "0 6px", backgroundColor: bg, color: fg }}
    >
      {sigla}
    </span>
  );
}

// ─────────────────────────── Hemiciclo (genérico, nacional) ───────────────────────────
const CX = 250, CY = 255, R0 = 60, DR = 26, SPACING = 14, CIRCLE_R = 6.5;

function hemiRows(n: number) {
  const rows: { r: number; count: number }[] = [];
  let remaining = n, rowIdx = 0;
  while (remaining > 0) {
    const r = R0 + rowIdx * DR;
    const maxInRow = Math.floor((Math.PI * r) / SPACING);
    const inRow = Math.min(maxInRow, remaining);
    rows.push({ r, count: inRow });
    remaining -= inRow; rowIdx++;
  }
  return rows;
}

function getOrderedCoordinates(totalSeats: number) {
  const rows = hemiRows(totalSeats);
  const coords: { x: number; y: number; angle: number }[] = [];
  rows.forEach((row) => {
    const step = Math.PI / (row.count + 1);
    for (let i = 0; i < row.count; i++) {
      const angle = Math.PI - step * (i + 1);
      coords.push({ x: CX + row.r * Math.cos(angle), y: CY - row.r * Math.sin(angle), angle });
    }
  });
  return coords.sort((a, b) => b.angle - a.angle);
}

function buildNationalSeats(parties: PartyResult[]) {
  const ordered = [...parties]
    .filter((p) => p.seats > 0)
    .sort((a, b) => orderIdx(a.party) - orderIdx(b.party));
  const flat = ordered.flatMap((p) =>
    Array.from({ length: p.seats }, () => ({ sigla: p.party, color: partyColor(p.party) }))
  );
  const coords = getOrderedCoordinates(flat.length);
  return flat.map((s, i) => ({ ...s, id: `s-${i}`, x: coords[i]?.x ?? 0, y: coords[i]?.y ?? 0 }));
}

// Nota: se conservan los puntos de color del hemiciclo tal cual (sin logos
// dentro de los círculos), a petición explícita — los logos se aplican en
// las tablas/listas, no aquí.
function Hemiciclo({ result }: { result: ChamberYearResult }) {
  const seats = useMemo(() => buildNationalSeats(result.parties), [result]);
  const [hover, setHover] = useState<{ sigla: string } | null>(null);
  return (
    <div className="relative">
      <svg viewBox="0 0 500 300" className="w-full max-w-md mx-auto block">
        {seats.map((s) => (
          <circle
            key={s.id}
            cx={s.x.toFixed(1)}
            cy={s.y.toFixed(1)}
            r={hover?.sigla === s.sigla ? CIRCLE_R + 0.8 : CIRCLE_R}
            fill={s.color}
            opacity={hover && hover.sigla !== s.sigla ? 0.25 : 1}
            style={{ cursor: "pointer", transition: "opacity 0.15s, r 0.15s" }}
            onMouseEnter={() => setHover({ sigla: s.sigla })}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        <text x={CX} y={CY - 10} textAnchor="middle" fontSize="11" fill="currentColor" opacity="0.4">
          {result.totalSeats} escaños
        </text>
      </svg>
      <p className="text-center text-xs text-muted-foreground mt-1 min-h-4">
        {hover ? `${partyName(hover.sigla)} (${hover.sigla})` : "Distribución de escaños"}
      </p>
    </div>
  );
}

// ─────────────────────────── Donut de votos (genérico, sobre votos válidos) ───────────────────────────
// Nota: el hueco sin colorear del donut representa el voto en blanco (parte de los
// votos válidos, pero sin candidatura ni escaños propios).
function PartyDonut({
  parties,
  validos,
  centerLabel,
}: {
  parties: PartyResult[];
  validos: number;
  centerLabel: string;
}) {
  const R = 78, STROKE = 30, C = 2 * Math.PI * R;
  const ordered = [...parties].filter((p) => p.votes > 0).sort((a, b) => b.votes - a.votes);
  const candTotal = candVotesFromList(ordered);
  const blanco = validos - candTotal;
  const [hover, setHover] = useState<string | null>(null);
  let offset = 0;
  return (
    <div className="relative">
      <svg viewBox="0 0 220 220" className="w-full max-w-[220px] mx-auto block">
        <circle cx={110} cy={110} r={R} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth={STROKE} />
        <g transform="rotate(-90 110 110)">
          {ordered.map((p) => {
            const frac = p.votes / validos;
            const dash = frac * C;
            const el = (
              <circle
                key={p.party}
                cx={110}
                cy={110}
                r={R}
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
        <text x="110" y="106" textAnchor="middle" fontSize="20" fontWeight="800" fill="currentColor">
          {hover ? `${pctSobreValidos(ordered.find((p) => p.party === hover)!.votes, candTotal, blanco).toFixed(1)}%` : fmt(validos)}
        </text>
        <text x="110" y="124" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.5">
          {hover ? hover : centerLabel}
        </text>
      </svg>
    </div>
  );
}

function candVotesFromList(parties: PartyResult[]): number {
  return parties.reduce((s, p) => s + p.votes, 0);
}

// ─────────────────────────── Lista ranking (votos o escaños) ───────────────────────────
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
  const totalSeats = useMemo(() => parties.reduce((s, p) => s + p.seats, 0), [parties]);
  const sorted = useMemo(() => {
    const filtered = parties.filter((p) => (mode === "votos" ? p.votes > 0 : p.seats > 0));
    return filtered.sort((a, b) => (mode === "votos" ? b.votes - a.votes : b.seats - a.seats));
  }, [parties, mode]);
  const maxVal = Math.max(1, ...sorted.map((p) => (mode === "votos" ? p.votes : p.seats)));

  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground mb-2">
        {mode === "votos" ? "Reparto de votos" : "Reparto de curules"}
      </p>
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {sorted.map((p) => {
          const value = mode === "votos" ? p.votes : p.seats;
          const pct = mode === "votos" ? pctSobreValidos(p.votes, candTotal, blanco) : totalSeats ? (p.seats / totalSeats) * 100 : 0;
          const barPct = (value / maxVal) * 100;
          return (
            <div key={p.party} className="flex items-center gap-2">
              <PartyBadge sigla={p.party} size={20} />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-xs mb-0.5 gap-2">
                  <span className="truncate font-medium">{partyName(p.party)}</span>
                  <span className="tabular-nums text-muted-foreground flex-shrink-0">
                    {mode === "votos" ? fmt(p.votes) : `${p.seats} esc.`}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${barPct}%`, backgroundColor: partyColor(p.party) }} />
                </div>
              </div>
              <span className="text-xs tabular-nums text-muted-foreground w-11 text-right flex-shrink-0">{pct.toFixed(1)}%</span>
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
          {mode === "votos" ? "Votos por partido (s/válidos)" : "Escaños obtenidos"}
        </p>
        <div className="flex rounded-lg border border-border overflow-hidden text-xs flex-shrink-0">
          {([["votos", "Votos"], ["escanos", "Escaños"]] as [VoteSeatMode, string][]).map(([m, label]) => (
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
      <div className="grid sm:grid-cols-2 gap-6">
        {mode === "votos" ? (
          <PartyDonut parties={result.parties} validos={validos} centerLabel="votos válidos" />
        ) : (
          <Hemiciclo result={result} />
        )}
        <RankedPartyList parties={result.parties} mode={mode} candTotal={candTotal} blanco={result.blanco} />
      </div>
    </div>
  );
}

// ─────────────────────────── Tabla resumen por partido (nacional) ───────────────────────────
function ResultTable({ result }: { result: ChamberYearResult }) {
  const candTotal = candVotesTotal(result.parties);
  const validos = votosValidos(candTotal, result.blanco);
  const emitidos = votosEmitidos(candTotal, result.blanco, result.nulo);
  const ordered = [...result.parties].sort((a, b) => b.votes - a.votes);
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground uppercase tracking-wide">
            <th className="px-3 py-2 font-medium">Partido</th>
            <th className="px-3 py-2 font-medium text-right">Votos</th>
            <th className="px-3 py-2 font-medium text-right">% (s/válidos)</th>
            <th className="px-3 py-2 font-medium text-right">Escaños</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((p) => (
            <tr key={p.party} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
              <td className="px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <PartyBadge sigla={p.party} size={22} />
                  <span className="text-xs text-muted-foreground truncate">{partyName(p.party)}</span>
                </div>
              </td>
              <td className="px-3 py-1.5 text-right tabular-nums">{fmt(p.votes)}</td>
              <td className="px-3 py-1.5 text-right tabular-nums text-muted-foreground">
                {pctSobreValidos(p.votes, candTotal, result.blanco).toFixed(2)}%
              </td>
              <td className="px-3 py-1.5 text-right font-semibold tabular-nums">{p.seats || "—"}</td>
            </tr>
          ))}
          <tr className="text-muted-foreground">
            <td className="px-3 py-1.5 text-xs">Votos en blanco</td>
            <td className="px-3 py-1.5 text-right tabular-nums text-xs">{fmt(result.blanco)}</td>
            <td className="px-3 py-1.5 text-right tabular-nums text-xs">
              {pctSobreValidos(result.blanco, candTotal, result.blanco).toFixed(2)}%
            </td>
            <td className="px-3 py-1.5" />
          </tr>
          <tr className="text-muted-foreground">
            <td className="px-3 py-1.5 text-xs">
              Votos nulos <span className="opacity-60">(fuera del cálculo de %)</span>
            </td>
            <td className="px-3 py-1.5 text-right tabular-nums text-xs">{fmt(result.nulo)}</td>
            <td className="px-3 py-1.5" />
            <td className="px-3 py-1.5" />
          </tr>
          <tr className="text-foreground bg-muted/20 font-medium">
            <td className="px-3 py-1.5 text-xs">Votos válidos</td>
            <td className="px-3 py-1.5 text-right tabular-nums text-xs">{fmt(validos)}</td>
            <td className="px-3 py-1.5" />
            <td className="px-3 py-1.5" />
          </tr>
        </tbody>
      </table>
      <p className="px-3 py-2 text-[11px] text-muted-foreground border-t border-border">
        Votos emitidos: {fmt(emitidos)} · Censo: {fmt(result.censoNacional)} · Participación:{" "}
        {participacion(emitidos, result.censoNacional).toFixed(1)}%
      </p>
    </div>
  );
}

// ─────────────────────────── Vista territorial (mapa + búsqueda + circunscripciones especiales) ───────────────────────────
interface TerritorialEntry {
  name: string;
  censo: number;
  votes: number;
  pct: number;
  seats?: number;
  color: string;
  leader: React.ReactNode;
}
interface TerritorialGroup {
  key: string;
  title: string;
  subtitle?: string;
  mappable: boolean;
  entries: TerritorialEntry[];
}

function buildLegislativeGroups(chamber: Chamber, result: ChamberYearResult): TerritorialGroup[] {
  const entries = Object.entries(result.circunscripciones);

  function toEntry([name, c]: [string, CircunscripcionResult]): TerritorialEntry {
    const winner = winnerOf(c.parties);
    const candTotal = candVotesTotal(c.parties);
    const seatSum = c.parties.reduce((s, p) => s + p.seats, 0);
    const color = winner ? partyColor(winner.party) : "#94a3b8";
    return {
      name,
      censo: c.censo,
      votes: winner ? winner.votes : 0,
      pct: winner ? pctSobreValidos(winner.votes, candTotal, c.blanco) : 0,
      seats: seatSum,
      color,
      leader: winner ? (
        <div className="flex items-center gap-2 min-w-0">
          <PartyBadge sigla={winner.party} size={22} />
          <span className="text-xs font-semibold truncate">{partyName(winner.party)}</span>
        </div>
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      ),
    };
  }

  if (chamber === "sen") {
    const provincial = entries.filter(([name]) => name !== "Circ. Nacional").map(toEntry);
    const nacional = entries.filter(([name]) => name === "Circ. Nacional").map(toEntry);
    return [
      { key: "prov", title: "Circunscripciones provinciales", subtitle: "3 escaños por provincia", mappable: true, entries: provincial },
      { key: "nac", title: "Circunscripción Nacional", subtitle: "Escaños asignados a nivel país, en una sola papeleta nacional", mappable: false, entries: nacional },
    ];
  }

  const provincial = entries.filter(([name]) => !NON_MAP_CIRCUNSCRIPCIONES.has(name)).map(toEntry);
  const internacional = entries.filter(([name]) => name === "Internacional").map(toEntry);
  const indigena = entries.filter(([name]) => name === "Indígena").map(toEntry);
  return [
    { key: "prov", title: "Circunscripciones territoriales", subtitle: "Provincias + Reunión (D.C.)", mappable: true, entries: provincial },
    { key: "ext", title: "Internacional", mappable: false, entries: internacional },
    { key: "ind", title: "Indígena", mappable: false, entries: indigena },
  ];
}

function buildPresidentialGroups(result: PresidentialRoundResult): TerritorialGroup[] {
  const entries = Object.entries(result.regiones);

  function toEntry([name, d]: [string, PresidentialRegionResult]): TerritorialEntry {
    const winner = [...d.candidatos].sort((a, b) => b.votes - a.votes)[0];
    const candTotal = d.candidatos.reduce((s, c) => s + c.votes, 0);
    const parsed = winner ? parseCoalicion(winner.coalicion) : { label: "", siglas: [] as string[] };
    const coalAsset = parsed.label ? findCoalitionAsset(parsed.label) : undefined;
    const color = coalAsset?.color ?? (parsed.siglas.length ? partyColor(parsed.siglas[0]) : "#94a3b8");
    const presidente = winner ? parseCandidatura(winner.candidatura).presidente : "—";
    const photo = winner ? findCandidatePhoto(presidente) : undefined;
    return {
      name,
      censo: d.censo,
      votes: winner ? winner.votes : 0,
      pct: winner ? pctSobreValidos(winner.votes, candTotal, d.blanco) : 0,
      color,
      leader: winner ? (
        <div className="flex items-center gap-2 min-w-0">
          <CandidateAvatar name={presidente} color={color} size={30} photo={photo} />
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{presidente}</p>
            <p className="text-[10px] text-muted-foreground truncate">{parsed.label}</p>
          </div>
        </div>
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      ),
    };
  }

  const geo = entries.filter(([name]) => name !== "Internacional").map(toEntry);
  const intl = entries.filter(([name]) => name === "Internacional").map(toEntry);
  return [
    { key: "geo", title: "Regiones", mappable: true, entries: geo },
    { key: "ext", title: "Internacional", mappable: false, entries: intl },
  ];
}

function TerritorialMapView({ groups }: { groups: TerritorialGroup[] }) {
  const visible = useMemo(() => groups.filter((g) => g.entries.length > 0), [groups]);
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [hovered, setHovered] = useState<string | null>(null);

  const activeIdx = Math.min(tab, Math.max(visible.length - 1, 0));
  const group = visible[activeIdx];

  if (!group) return null;

  const filtered = group.entries.filter((e) => normalizeSearch(e.name).includes(normalizeSearch(search)));
  const colorFor = (name: string) => group.entries.find((e) => e.name === name)?.color ?? "#cbd5e1";

  function handleTab(i: number) {
    setTab(i);
    setSearch("");
    setHovered(null);
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden mt-4">
      <div className="flex items-center justify-between px-3 pt-3">
        <p className="text-sm font-medium text-muted-foreground">Resultados por circunscripción</p>
      </div>
      {visible.length > 1 && (
        <div className="flex gap-1 px-3 pt-2 border-b border-border">
          {visible.map((g, i) => (
            <button
              key={g.key}
              onClick={() => handleTab(i)}
              className={`px-3 py-1.5 text-xs font-medium border-b-2 -mb-px transition-all ${
                i === activeIdx ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {g.title}
            </button>
          ))}
        </div>
      )}

      <div className="p-4">
        {group.subtitle && <p className="text-xs text-muted-foreground mb-3">{group.subtitle}</p>}

        {group.mappable ? (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-muted/10 rounded-lg p-2 flex items-center justify-center">
              <ProvinceMap
                colorFor={colorFor}
                hovered={hovered}
                onHover={setHovered}
                onSelect={setHovered}
                className="w-full h-auto max-h-[440px]"
              />
            </div>
            <div>
              <div className="relative mb-2">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar circunscripción…"
                  className="w-full text-sm rounded-lg border border-border bg-transparent pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {filtered.map((e) => (
                  <div
                    key={e.name}
                    onMouseEnter={() => setHovered(e.name)}
                    onMouseLeave={() => setHovered(null)}
                    className={`rounded-lg border p-2.5 transition-colors cursor-default ${
                      hovered === e.name ? "border-primary bg-primary/5" : "border-border"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-semibold">{e.name}</span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">Censo {fmt(e.censo)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {e.leader}
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold tabular-nums">{fmt(e.votes)}</p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {e.pct.toFixed(1)}%{e.seats !== undefined ? ` · ${e.seats} esc.` : ""}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {!filtered.length && (
                  <p className="text-xs text-muted-foreground text-center py-6">Sin resultados para "{search}"</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {group.entries.map((e) => (
              <div key={e.name} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">{e.name}</span>
                  <span className="text-[11px] text-muted-foreground tabular-nums">Censo {fmt(e.censo)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  {e.leader}
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold tabular-nums">{fmt(e.votes)}</p>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      {e.pct.toFixed(1)}%{e.seats !== undefined ? ` · ${e.seats} esc.` : ""}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────── Avatar de candidato (foto o iniciales) ───────────────────────────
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
        className="rounded-full object-cover ring-4 ring-background shadow-md flex-shrink-0"
      />
    );
  }

  return (
    <div
      className="rounded-full flex items-center justify-center font-black ring-4 ring-background shadow-md flex-shrink-0"
      style={{ width: size, height: size, backgroundColor: color, color: contrastText(color), fontSize: size * 0.34 }}
      title={name}
    >
      {initials}
    </div>
  );
}

// ─────────────────────────── Tarjeta de candidatura presidencial ───────────────────────────
function CandidateCard({
  candidatura,
  coalicion,
  votes,
  candTotal,
  blanco,
  maxVotes,
  isWinner,
}: {
  candidatura: string;
  coalicion: string;
  votes: number;
  candTotal: number;
  blanco: number;
  maxVotes: number;
  isWinner: boolean;
}) {
  const { presidente, vicepresidente } = parseCandidatura(candidatura);
  const { label: coalLabel, siglas } = parseCoalicion(coalicion);
  const coalAsset = findCoalitionAsset(coalLabel);
  const color = coalAsset?.color ?? (siglas.length ? partyColor(siglas[0]) : "#64748b");
  const barPct = Math.max(6, (votes / maxVotes) * 100);
  const votePct = pctSobreValidos(votes, candTotal, blanco);
  const presFoto = findCandidatePhoto(presidente);
  const vpFoto = findCandidatePhoto(vicepresidente);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center text-center px-2 py-4 rounded-2xl border transition-all ${isWinner ? "border-primary/40 bg-primary/5" : "border-border bg-card"}`}
    >
      <p className="text-lg md:text-xl font-black tabular-nums leading-tight">{fmt(votes)}</p>
      <p className="text-[11px] font-semibold text-muted-foreground -mt-0.5">{votePct.toFixed(2)} %</p>

      <div className="relative w-full flex justify-center items-end mt-3" style={{ height: 132 }}>
        <div
          className="w-16 md:w-20 rounded-t-xl transition-all"
          style={{ height: `${barPct}%`, backgroundColor: `${color}26` }}
        />
        <div className="absolute bottom-2 flex items-end -space-x-4">
          <CandidateAvatar name={presidente} color={color} size={54} photo={presFoto} />
          <CandidateAvatar name={vicepresidente} color={color} size={40} photo={vpFoto} />
        </div>
      </div>

      <p className="mt-3 text-sm font-bold leading-tight">{presidente}</p>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Presidencia</p>
      <p className="mt-1.5 text-xs font-semibold leading-tight">{vicepresidente}</p>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Vicepresidencia</p>

      <div
        className="mt-3 flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-full text-[10px] font-bold leading-tight"
        style={{ backgroundColor: color, color: contrastText(color) }}
        title={coalicion}
      >
        {coalAsset?.logo && (
          <img src={coalAsset.logo} alt="" className="w-4 h-4 rounded-full object-contain bg-white/85 flex-shrink-0" />
        )}
        <span className="truncate">{coalLabel}</span>
      </div>
    </motion.div>
  );
}

function PresidentialRound({ result }: { result: PresidentialRoundResult }) {
  const candTotal = candVotesTotalPres(result.candidatos);
  const validos = votosValidos(candTotal, result.blanco);
  const emitidos = votosEmitidos(candTotal, result.blanco, result.nulo);
  const ordered = [...result.candidatos].sort((a, b) => b.votes - a.votes);
  const maxVotes = ordered[0]?.votes ?? 1;
  const part = participacion(emitidos, result.censoNacional);
  const groups = useMemo(() => buildPresidentialGroups(result), [result]);

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Censo electoral", value: fmt(result.censoNacional) },
          { label: "Votos válidos", value: fmt(validos) },
          { label: "Votos en blanco", value: `${pctSobreValidos(result.blanco, candTotal, result.blanco).toFixed(2)}%` },
          { label: "Participación", value: `${part.toFixed(1)}%` },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-3 text-center">
            <p className="text-base font-bold text-foreground tabular-nums">{s.value}</p>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {ordered.map((c, i) => (
          <CandidateCard
            key={c.candidatura}
            candidatura={c.candidatura}
            coalicion={c.coalicion}
            votes={c.votes}
            candTotal={candTotal}
            blanco={result.blanco}
            maxVotes={maxVotes}
            isWinner={i === 0}
          />
        ))}
      </div>

      <TerritorialMapView groups={groups} />
    </div>
  );
}

// ─────────────────────────── Helpers para sub-agregados ───────────────────────────

/** Construye un ChamberYearResult sumando todas las circunscripciones excepto las indicadas. */
function buildSubAggregate(
  result: ChamberYearResult,
  excludeKeys: string[],
): ChamberYearResult {
  const filtered = Object.entries(result.circunscripciones).filter(
    ([name]) => !excludeKeys.includes(name),
  );
  const partyMap = new Map<string, PartyResult>();
  let blanco = 0, nulo = 0, censo = 0;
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
        partyMap.set(p.party, { party: p.party, votes: p.votes, seats: p.seats });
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

/** Extrae una única circunscripción como ChamberYearResult para mostrarla en el panel principal. */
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
  const activeYears = Object.keys(chamber === "sen" ? SENADO_RESULTS : CAMARA_RESULTS).sort();
  const [year, setYear] = useState(activeYears[activeYears.length - 1]);
  const [senadoTab, setSenadoTab] = useState<SenadoSubTab>("nac");
  const [camaraTab, setCamaraTab] = useState<CamaraSubTab>("terr");

  const data = chamber === "sen" ? SENADO_RESULTS : CAMARA_RESULTS;
  const currentYear = data[year] ? year : activeYears[activeYears.length - 1];
  const result = data[currentYear];

  const subResult = useMemo((): ChamberYearResult => {
    if (chamber === "sen") {
      if (senadoTab === "nac") return circToYearResult(result, "Circ. Nacional") ?? result;
      return buildSubAggregate(result, ["Circ. Nacional"]);
    } else {
      if (camaraTab === "ind") return circToYearResult(result, "Indígena") ?? result;
      return buildSubAggregate(result, ["Indígena"]);
    }
  }, [chamber, senadoTab, camaraTab, result]);

  const groups = useMemo(() => buildLegislativeGroups(chamber, subResult), [chamber, subResult]);

  function handleChamber(c: Chamber) {
    setChamber(c);
    const ys = Object.keys(c === "sen" ? SENADO_RESULTS : CAMARA_RESULTS).sort();
    setYear(ys[ys.length - 1]);
  }

  const censoNote =
    chamber === "sen" && senadoTab === "nac"
      ? " (Circ. Nacional — papeleta única nacional)"
      : chamber === "sen" && senadoTab === "prov"
      ? " (Agregado circunscripciones provinciales)"
      : chamber === "cam" && camaraTab === "ind"
      ? " (Circunscripción Indígena)"
      : "";

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center mb-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Cámara / Senado */}
          {([["sen", "Senado"], ["cam", "Cámara"]] as [Chamber, string][]).map(([c, label]) => (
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
              {([["nac", "Circ. Nacional"], ["prov", "Provincias"]] as [SenadoSubTab, string][]).map(([t, label]) => (
                <button
                  key={t}
                  onClick={() => setSenadoTab(t)}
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
              {([["terr", "Territoriales"], ["ind", "Circ. Indígena"]] as [CamaraSubTab, string][]).map(([t, label]) => (
                <button
                  key={t}
                  onClick={() => setCamaraTab(t)}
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
              onClick={() => setYear(y)}
              className={`px-4 py-1.5 text-sm transition-all ${currentYear === y ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground mb-4">
        {result.turno} · Censo {fmt(subResult.censoNacional)}{censoNote}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${chamber}-${currentYear}-${chamber === "sen" ? senadoTab : camaraTab}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          <NationalResultPanel result={subResult} />
          <div className="mt-4">
            <ResultTable result={subResult} />
          </div>
          <TerritorialMapView groups={groups} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────── Componente principal ───────────────────────────
export default function Elecciones() {
  const [section, setSection] = useState<Section>("legislativas");
  const [round, setRound] = useState<keyof typeof PRESIDENCIAL_RESULTS>("segunda_2026");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
          <Vote size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">Elecciones</h2>
          <p className="text-sm text-muted-foreground">Resultados históricos legislativos y presidenciales</p>
        </div>
      </div>

      <div className="flex rounded-lg border border-border overflow-hidden w-fit mb-6">
        {([["legislativas", "Legislativas", Landmark], ["presidencial", "Presidencial", Users2]] as [Section, string, typeof Landmark][]).map(
          ([s, label, Icon]) => (
            <button
              key={s}
              onClick={() => setSection(s)}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm transition-all ${section === s ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}
            >
              <Icon size={14} />
              {label}
            </button>
          )
        )}
      </div>

      <AnimatePresence mode="wait">
        {section === "legislativas" ? (
          <motion.div key="leg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <LegislativeView />
          </motion.div>
        ) : (
          <motion.div key="pres" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex rounded-lg border border-border overflow-hidden w-fit mb-6">
              {(Object.keys(PRESIDENCIAL_RESULTS) as (keyof typeof PRESIDENCIAL_RESULTS)[]).map((r) => (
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