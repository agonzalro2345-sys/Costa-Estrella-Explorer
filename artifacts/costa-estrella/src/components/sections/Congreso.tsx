import { useState, useMemo, useId, Fragment, useCallback, useRef, useEffect } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import {
  PARTIES, CONGRESS_SEN, CONGRESS_CAM, PARTY_COLORS,
  MESA_SEN, MESA_CAM,
  SEN_DATA, CAM_DATA, BLOQUE_MAP, BLOQUE_COLORS, PARTY_ORDER,
  getCircKey, contrastText, type CircunscripcionSeat,
} from "@/data/costaEstrella";
import { PartyTooltip, MemberSeatCard, CircPartyTooltip } from "@/components/PartyTooltip";
import { getOrderedCoordinates, getSeatRadius } from "@/data/hemiciclo";
import { PARTY_LOGOS } from "@/data/electionAssets";
import congresoBanner from "@assets/Costa_Estrella_(4)_1778385007802.png";

type Tab    = "sen" | "cam";
type Mode   = "hemiciclo" | "circunscripciones";
type Bloque = "Gobierno" | "Independientes" | "Oposición";

const BLOQUE_MAP_COLORS: Record<Bloque, string> = {
  "Gobierno":       "#f43f5e",
  "Independientes": "#f59e0b",
  "Oposición":      "#3b82f6",
};
const BLOQUE_DIM: Record<Bloque, string> = {
  "Gobierno":       "#fda4af44",
  "Independientes": "#fde68a44",
  "Oposición":      "#93c5fd44",
};

function toSvgId(name: string): string {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_");
}

const CX = 250, CY = 255, MESA_R = 7;

function buildSeats(tab: Tab) {
  const mesa      = tab === "sen" ? MESA_SEN : MESA_CAM;
  const mesaNames = mesa.map(m => m.name);
  const members   = tab === "sen" ? CONGRESS_SEN : CONGRESS_CAM;
  const flat = [...PARTIES].sort((a, b) => a.order - b.order).flatMap(p => {
    const n = tab === "sen" ? p.sen : p.cam;
    const mesaLegs   = mesa.filter(m => m.isLegislator && m.party === p.sigla);
    const regular    = members.filter(m => m.party === p.sigla && !mesaNames.includes(m.name));
    const mesaMembers = mesaLegs.map(m => ({ name: m.name, circ: "Mesa Directiva", periodo: "", party: m.party }));
    const all        = [...regular, ...mesaMembers];
    return Array.from({ length: n - mesaLegs.length }, (_, i) => ({
      id: `${p.sigla}-${i}`, color: p.color, sigla: p.sigla, bloque: p.bloque,
      memberName: all[i]?.name ?? `[${p.sigla} ${i+1}]`,
      memberCirc: all[i]?.circ ?? "", memberPeriodo: all[i]?.periodo ?? "",
      x: 0, y: 0,
    }));
  });
  const coords = getOrderedCoordinates(flat.length, CX, CY);
  return flat.map((s, i) => ({ ...s, id: `seat-${i}`, x: coords[i]?.x ?? 0, y: coords[i]?.y ?? 0 }));
}

function bezierPt(t: number, p0x: number, p0y: number, p1x: number, p1y: number, p2x: number, p2y: number) {
  const u = 1 - t;
  return { x: u*u*p0x+2*u*t*p1x+t*t*p2x, y: u*u*p0y+2*u*t*p1y+t*t*p2y };
}
function mesaPositions(n: number) {
  return Array.from({ length: n }, (_, i) =>
    bezierPt((i+1)/(n+1), CX-100, CY+50, CX, CY-32, CX+100, CY+50)
  );
}

export default function Congreso() {
  const logoClipId = useId();
  const [tab,  setTab]  = useState<Tab>("sen");
  const [mode, setMode] = useState<Mode>("hemiciclo");
  const [bloqueFilter, setBloqueFilter] = useState<Bloque | null>(null);

  function handleTabChange(t: Tab) {
    setTab(t);
    setSvgHover(null); setMesaHover(null); setActiveFilter(null);
    setSearch(""); setSortKey("name"); setSortDir(1);
    setMapHovered(null); setMapSelected(null);
  }

  // Hemiciclo state
  const [svgHover,    setSvgHover]    = useState<{ id: string; sigla: string; memberName: string; memberCirc: string; memberPeriodo: string; x: number; y: number } | null>(null);
  const [mesaHover,   setMesaHover]   = useState<{ cargo: string; name: string; party: string; x: number; y: number } | null>(null);
  const [activeFilter, setActiveFilter] = useState<{ type: "party" | "bloque"; value: string } | null>(null);
  const [simMode,     setSimMode]     = useState(false);
  const [votes,       setVotes]       = useState<Record<string, "favor" | "contra" | "abstencion" | null>>({});
  const [majority,    setMajority]    = useState<"simple" | "absoluta" | "dos_tercios" | "tres_quintos">("simple");
  const [presidentialTieBreak, setPresidentialTieBreak] = useState<"favor" | "contra">("favor");
  const [votoFinalizado, setVotoFinalizado] = useState(false);

  // Circunscripciones state
  const [search,      setSearch]      = useState("");
  const [sortKey,     setSortKey]     = useState<"name" | "total">("name");
  const [sortDir,     setSortDir]     = useState(1);
  const [mapHovered,  setMapHovered]  = useState<string | null>(null);
  const [mapSelected, setMapSelected] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  function toggleSort(k: "name" | "total") {
    if (sortKey === k) setSortDir(d => d * -1);
    else { setSortKey(k); setSortDir(1); }
  }

  // Hemiciclo data
  const seats   = buildSeats(tab);
  const mesa    = tab === "sen" ? MESA_SEN : MESA_CAM;
  const mesaPos = mesaPositions(mesa.length);
  const total   = tab === "sen" ? 100 : 255;
  const circleR = getSeatRadius(seats.length);
  const gov = PARTIES.filter(p => p.bloque === "Gobierno").reduce((s,p) => s+(tab==="sen"?p.sen:p.cam), 0);
  const ind = PARTIES.filter(p => p.bloque === "Independientes").reduce((s,p) => s+(tab==="sen"?p.sen:p.cam), 0);
  const opo = PARTIES.filter(p => p.bloque === "Oposición").reduce((s,p) => s+(tab==="sen"?p.sen:p.cam), 0);
  const isFiltered = (seat: typeof seats[number]) => {
    if (simMode || !activeFilter) return false;
    return activeFilter.type === "party" ? seat.sigla !== activeFilter.value : seat.bloque !== activeFilter.value;
  };
  const currentParties = [...PARTIES].sort((a,b) => a.order-b.order).filter(p => (tab==="sen"?p.sen:p.cam) > 0);
  const favor      = currentParties.reduce((s,p) => votes[p.sigla]==="favor"      ? s+(tab==="sen"?p.sen:p.cam) : s, 0);
  const contra     = currentParties.reduce((s,p) => votes[p.sigla]==="contra"     ? s+(tab==="sen"?p.sen:p.cam) : s, 0);
  const abstencion = currentParties.reduce((s,p) => votes[p.sigla]==="abstencion" ? s+(tab==="sen"?p.sen:p.cam) : s, 0);
  const sinVotar   = total - favor - contra - abstencion;
  const umbral           = { simple: contra+abstencion+1, absoluta: Math.floor(total/2)+1, dos_tercios: Math.ceil(total*2/3), tres_quintos: Math.ceil(total*3/5) }[majority];
  const aprueba          = favor >= umbral;
  const hayEmpate        = tab==="sen" && (majority==="simple"||majority==="absoluta") && favor>0 && favor===(contra+abstencion);
  const apruebaPorEmpate = hayEmpate && presidentialTieBreak==="favor";
  const mostrarResultados = sinVotar===0 || votoFinalizado;
  const bloques = ["Gobierno", "Independientes", "Oposición"] as const;

  const handleSeatEnter = useCallback((e: React.MouseEvent<SVGCircleElement>, seat: typeof seats[number]) => {
    setSvgHover({ id: seat.id, sigla: seat.sigla, memberName: seat.memberName, memberCirc: seat.memberCirc, memberPeriodo: seat.memberPeriodo, x: e.clientX, y: e.clientY });
    setMesaHover(null);
  }, []);
  const handleMesaEnter = useCallback((e: React.MouseEvent<SVGCircleElement>, m: typeof mesa[number]) => {
    setMesaHover({ cargo: m.cargo, name: m.name, party: m.party, x: e.clientX, y: e.clientY });
    setSvgHover(null);
  }, [mesa]);
  const handleSvgMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (svgHover)  setSvgHover(prev  => prev  ? { ...prev, x: e.clientX, y: e.clientY } : null);
    if (mesaHover) setMesaHover(prev => prev  ? { ...prev, x: e.clientX, y: e.clientY } : null);
  }, [svgHover, mesaHover]);
  const statusText = mesaHover
    ? `Mesa Directiva · ${mesaHover.cargo} — ${mesaHover.name} (${mesaHover.party})`
    : svgHover
      ? (svgHover.memberName.startsWith("[") ? svgHover.memberName : `${svgHover.memberName} · ${svgHover.sigla} · ${svgHover.memberCirc}`)
      : "Pasa el cursor sobre un escaño o la mesa directiva";

  // Circunscripciones data
  const rawData    = tab === "sen" ? SEN_DATA : CAM_DATA;
  const allMembers = tab === "sen" ? CONGRESS_SEN : CONGRESS_CAM;
  const circTypes  = ["Nacional", "Distrito Capital", "Provincia", "Especial"] as const;
  const typeLabel: Record<string, string> = {
    Nacional: "Circunscripción nacional",
    "Distrito Capital": "Distrito Capital",
    Provincia: "Provincias",
    Especial: "Circunscripciones especiales",
  };

  const bloqueWinner = useMemo<Record<string, Bloque>>(() => {
    const map: Record<string, Bloque> = {};
    for (const r of rawData) {
      const counts: Record<string, number> = { Gobierno: 0, Independientes: 0, "Oposición": 0 };
      for (const [party, n] of Object.entries(r.seats)) {
        const bl = BLOQUE_MAP[party] as Bloque;
        if (bl) counts[bl] = (counts[bl] || 0) + n;
      }
      const winner = (Object.entries(counts).sort((a,b) => b[1]-a[1])[0]?.[0] ?? "Independientes") as Bloque;
      map[toSvgId(r.name)] = winner;
    }
    return map;
  }, [rawData]);

  const mapTooltipData = useMemo(() => {
    if (!mapHovered) return null;
    const r = rawData.find(row => toSvgId(row.name) === mapHovered);
    if (!r) return null;
    return {
      name: r.name,
      totalSeats: Object.values(r.seats).reduce((s,v) => s+v, 0),
      partiesList: Object.entries(r.seats).sort((a,b) => PARTY_ORDER.indexOf(a[0])-PARTY_ORDER.indexOf(b[0])),
      type: r.type,
    };
  }, [mapHovered, rawData]);

  function mapFillFor(svgId: string): string {
    const winner = bloqueWinner[svgId];
    if (!winner) return "#334155";
    if (mapSelected && toSvgId(mapSelected) === svgId) return "#EFBF04";
    if (mapHovered === svgId) return "#fbbf24";
    if (bloqueFilter) return winner === bloqueFilter ? BLOQUE_MAP_COLORS[winner] : BLOQUE_DIM[winner];
    return BLOQUE_MAP_COLORS[winner];
  }

  function handleMapClick(svgId: string) {
    const r = rawData.find(row => toSvgId(row.name) === svgId);
    if (!r) return;
    const next = mapSelected === r.name ? null : r.name;
    setMapSelected(next);
    if (next) setTimeout(() => {
      tableRef.current?.querySelector(`[data-circ="${svgId}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 50);
  }

  useEffect(() => {
    if (!mapSelected || !tableRef.current) return;
    tableRef.current.querySelector(`[data-circ="${toSvgId(mapSelected)}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [mapSelected]);

  const circRows = useMemo(() => {
    let data = [...rawData];
    const q = search.toLowerCase().trim();
    if (q) data = data.filter(r => r.name.toLowerCase().includes(q) || Object.keys(r.seats).some(p => p.toLowerCase().includes(q)));
    if (bloqueFilter) data = data.filter(r => bloqueWinner[toSvgId(r.name)] === bloqueFilter);
    data.sort((a, b) => {
      if (sortKey === "total") {
        const ta = Object.values(a.seats).reduce((s,v) => s+v, 0);
        const tb = Object.values(b.seats).reduce((s,v) => s+v, 0);
        return (ta-tb)*sortDir;
      }
      return a.name.localeCompare(b.name, "es")*sortDir;
    });
    return data;
  }, [tab, search, sortKey, sortDir, rawData, bloqueFilter, bloqueWinner]);

  const grouped = useMemo(() => {
    if (search.trim() || sortKey === "total" || bloqueFilter) return null;
    const map: Record<string, CircunscripcionSeat[]> = {};
    for (const type of circTypes) {
      const g = circRows.filter(r => r.type === type);
      if (g.length) map[type] = g;
    }
    return map;
  }, [circRows, search, sortKey, bloqueFilter]);

  function RowItem({ r }: { r: CircunscripcionSeat }) {
    const rowTotal = Object.values(r.seats).reduce((s,v) => s+v, 0);
    const sorted   = Object.entries(r.seats).sort((a,b) => PARTY_ORDER.indexOf(a[0])-PARTY_ORDER.indexOf(b[0]));
    const bGov = sorted.filter(([p]) => BLOQUE_MAP[p]==="Gobierno").reduce((s,[,n]) => s+n, 0);
    const bInd = sorted.filter(([p]) => BLOQUE_MAP[p]==="Independientes").reduce((s,[,n]) => s+n, 0);
    const bOpo = sorted.filter(([p]) => BLOQUE_MAP[p]==="Oposición").reduce((s,[,n]) => s+n, 0);
    const circKey = getCircKey(r.name);
    const svgId   = toSvgId(r.name);
    const isSel   = mapSelected === r.name;
    const isHov   = mapHovered  === svgId;
    return (
      <tr
        data-circ={svgId}
        className={`border-t border-border transition-colors cursor-pointer ${isSel ? "bg-primary/10" : isHov ? "bg-amber-500/5" : "hover:bg-muted/20"}`}
        onMouseEnter={() => setMapHovered(svgId)}
        onMouseLeave={() => setMapHovered(null)}
        onClick={() => { const next = mapSelected === r.name ? null : r.name; setMapSelected(next); }}
      >
        <td className="px-3 py-2.5">
          <div className="flex items-center gap-2">
            {isSel && <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "#EFBF04" }} />}
            <div>
              <p className="font-medium text-sm text-foreground">{r.name}</p>
              <p className="text-xs text-muted-foreground">{r.type}</p>
            </div>
          </div>
        </td>
        <td className="px-3 py-2.5 text-right font-semibold text-foreground tabular-nums">{rowTotal}</td>
        <td className="px-3 py-2.5">
          <div className="flex flex-wrap gap-1">
            {sorted.map(([p, n]) => {
              const bg = PARTY_COLORS[p] || "#888";
              const fg = contrastText(bg);
              const circMembers = allMembers.filter(m => m.party===p && m.circ===circKey);
              return (
                <CircPartyTooltip key={p} sigla={p} circName={r.name} members={circMembers}>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-semibold cursor-default select-none hover:scale-110 transition-transform" style={{ background: bg, color: fg }}>
                    {p} {n}
                  </span>
                </CircPartyTooltip>
              );
            })}
          </div>
        </td>
        <td className="px-3 py-2.5">
          <div className="flex h-2 rounded-full overflow-hidden gap-px min-w-16">
            {([["Gobierno",bGov],["Independientes",bInd],["Oposición",bOpo]] as [string,number][]).filter(([,n]) => n>0).map(([bl,n]) => (
              <div key={bl} style={{ flex: n, background: BLOQUE_COLORS[bl as keyof typeof BLOQUE_COLORS] }} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {bGov>0?`G:${bGov} `:""}{bInd>0?`I:${bInd} `:""}{bOpo>0?`O:${bOpo}`:""}
          </p>
        </td>
      </tr>
    );
  }

  // Tarjetas de bloque compartidas
  const bloqueCards = (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {([
        { label: "Gobierno"       as Bloque, value: gov, pct: Math.round(gov/total*100), color: "text-rose-500",  ring: "ring-rose-500"  },
        { label: "Independientes" as Bloque, value: ind, pct: Math.round(ind/total*100), color: "text-amber-500", ring: "ring-amber-500" },
        { label: "Oposición"      as Bloque, value: opo, pct: Math.round(opo/total*100), color: "text-blue-500",  ring: "ring-blue-500"  },
      ]).map(c => {
        const isActive = mode==="hemiciclo"
          ? activeFilter?.type==="bloque" && activeFilter.value===c.label
          : bloqueFilter===c.label;
        return (
          <div
            key={c.label}
            className={`bg-card border border-border rounded-lg p-3 cursor-pointer transition-all select-none ${isActive ? `ring-2 ${c.ring} ring-offset-1 ring-offset-background` : "hover:bg-muted/20"}`}
            onClick={e => {
              e.stopPropagation();
              if (mode==="hemiciclo") {
                setActiveFilter(isActive ? null : { type: "bloque", value: c.label });
              } else {
                setBloqueFilter(isActive ? null : c.label);
                setMapSelected(null);
              }
            }}
          >
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-xs text-muted-foreground">{c.pct}%</p>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8" onClick={() => setActiveFilter(null)}>

      {/* Cabecera */}
      <div className="flex items-center gap-4 mb-6">
        <img src={congresoBanner} alt="Congreso de Costa Estrella" className="h-10 w-auto" />
        <div>
          <h2 className="text-xl font-bold text-foreground">Congreso de Costa Estrella</h2>
          <p className="text-sm text-muted-foreground">Composición y distribución de escaños · 2022–2026</p>
        </div>
      </div>

      {/* Controles */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center mb-6">
        <div className="flex gap-2">
          {(["sen","cam"] as Tab[]).map(t => (
            <button key={t} onClick={() => handleTabChange(t)} data-testid={`tab-congreso-${t}`}
              className={`px-4 py-1.5 rounded-lg text-sm border transition-all ${tab===t ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}>
              {t==="sen" ? "Senado (100)" : "Cámara (255)"}
            </button>
          ))}
        </div>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {([["hemiciclo","Hemiciclo"],["circunscripciones","Por circunscripción"]] as [Mode,string][]).map(([m,label]) => (
            <button key={m} onClick={() => { setMode(m); setBloqueFilter(null); setMapSelected(null); setMapHovered(null); }}
              className={`px-4 py-1.5 text-sm transition-all ${mode===m ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tarjetas bloque — compartidas */}
      {bloqueCards}

      {/* ════════════════════════ MODO HEMICICLO ════════════════════════ */}
      {mode === "hemiciclo" && (
        <>
          <div className="bg-card border border-border rounded-xl p-4 mb-6">
            <svg viewBox="0 0 500 310" className="w-full max-w-4xl mx-auto block"
              onMouseMove={handleSvgMouseMove}
              onMouseLeave={() => { setSvgHover(null); setMesaHover(null); }}
              onClick={e => e.stopPropagation()}>
              {seats.map(seat => {
                const isHov = svgHover?.id === seat.id;
                const simColor = simMode
                  ? votes[seat.sigla]==="favor"      ? "#00a63e"
                  : votes[seat.sigla]==="contra"     ? "#e7000b"
                  : votes[seat.sigla]==="abstencion" ? "#f59e0b"
                  : seat.color : seat.color;
                return (
                  <circle key={seat.id} cx={seat.x.toFixed(1)} cy={seat.y.toFixed(1)}
                    r={isHov ? circleR+1 : circleR} fill={simColor}
                    stroke={isHov?"white":"transparent"} strokeWidth={isHov?"1.5":"0"}
                    opacity={simMode?(votes[seat.sigla]?1:0.25):isFiltered(seat)?0.15:1}
                    style={{ cursor:"pointer", transition:"fill 0.2s, opacity 0.2s" }}
                    onMouseEnter={e => handleSeatEnter(e, seat)} />
                );
              })}
              {mesaPos.map((pos,i) => {
                const m = mesa[i];
                const color = !simMode ? PARTY_COLORS[m.party]||"#888"
                  : tab==="sen" && m.cargo==="Presidencia"
                    ? (!hayEmpate ? "#6b7280" : apruebaPorEmpate?"#22c55e":"#ef4444")
                  : votes[m.party]==="favor"      ? "#00a63e"
                  : votes[m.party]==="contra"     ? "#e7000b"
                  : votes[m.party]==="abstencion" ? "#f59e0b"
                  : PARTY_COLORS[m.party]||"#888";
                const isHov = mesaHover?.name === m.name;
                return (
                  <g key={i}>
                    <circle cx={pos.x.toFixed(1)} cy={pos.y.toFixed(1)} r={isHov?MESA_R+1:MESA_R}
                      fill={color} stroke={isHov?"white":"rgba(255,255,255,0.4)"} strokeWidth={isHov?"1.5":"0.8"}
                      opacity={simMode?(m.cargo==="Presidencia"&&tab==="sen")?(hayEmpate?1:0.25):(votes[m.party]?1:0.25):1}
                      style={{ cursor:"pointer", transition:"r 0.1s" }}
                      onMouseEnter={e => handleMesaEnter(e, m)} />
                    <text x={pos.x.toFixed(1)} y={(pos.y-MESA_R-3).toFixed(1)} textAnchor="middle" fontSize="5.5" fill="currentColor" opacity="0.55" style={{ pointerEvents:"none" }}>{m.short}</text>
                  </g>
                );
              })}
              <text x={CX} y={CY+30} textAnchor="middle" fontSize="6.5" className="font-sans fill-current" opacity="0.35">Mesa Directiva</text>
              {svgHover ? (
                <>
                  <defs>
                    <clipPath id={`${logoClipId}-logo`}>
                      <rect x={CX - 20} y={CY - 88} width="40" height="40" rx="8" ry="8" />
                    </clipPath>
                  </defs>
                  {PARTY_LOGOS[svgHover.sigla] && (
                    <>
                      <rect
                        x={CX - 20} y={CY - 88} width="40" height="40" rx="8" ry="8"
                        fill="white" stroke="currentColor" strokeOpacity="0.12"
                        style={{ pointerEvents: "none" }}
                      />
                      <image
                        href={PARTY_LOGOS[svgHover.sigla]}
                        x={CX - 20} y={CY - 88}
                        width="40" height="40"
                        preserveAspectRatio="xMidYMid slice"
                        clipPath={`url(#${logoClipId}-logo)`}
                        style={{ pointerEvents: "none" }}
                      />
                    </>
                  )}
                  <text
                    x={CX} y={CY - 40}
                    textAnchor="middle" fontSize="7"
                    className="font-sans font-semibold uppercase tracking-wide"
                    fill={PARTY_COLORS[svgHover.sigla] ?? "currentColor"}
                    style={{ pointerEvents: "none", letterSpacing: "0.02em" }}
                  >
                    {PARTIES.find(p => p.sigla === svgHover.sigla)?.name ?? svgHover.sigla}
                  </text>
                  <text
                    x={CX} y={CY - 17}
                    textAnchor="middle" fontSize="21"
                    className="font-sans font-extrabold tabular-nums"
                    fill={PARTY_COLORS[svgHover.sigla] ?? "currentColor"}
                    style={{ pointerEvents: "none" }}
                  >
                    {tab === "sen"
                      ? currentParties.find(p => p.sigla === svgHover.sigla)?.sen
                      : currentParties.find(p => p.sigla === svgHover.sigla)?.cam}
                  </text>
                  <text
                    x={CX} y={CY - 4}
                    textAnchor="middle" fontSize="6"
                    className="font-sans font-medium uppercase tracking-wide fill-current"
                    opacity="0.45"
                    style={{ pointerEvents: "none" }}
                  >
                    Escaños
                  </text>
                </>
              ) : (
                <text x={CX} y={CY-25} textAnchor="middle" fontSize="10" className="font-sans fill-current" opacity="0.35">{total} escaños</text>
              )}
            </svg>
            <p className="text-center text-xs text-muted-foreground mt-2 min-h-4 truncate px-4">{statusText}</p>
          </div>

          {svgHover  && <MemberSeatCard sigla={svgHover.sigla}  memberName={svgHover.memberName}  memberCirc={svgHover.memberCirc}  memberPeriodo={svgHover.memberPeriodo}  x={svgHover.x}  y={svgHover.y} />}
          {mesaHover && <MemberSeatCard sigla={mesaHover.party} memberName={mesaHover.name}        memberCirc={mesaHover.cargo}       memberPeriodo="Mesa Directiva"          x={mesaHover.x} y={mesaHover.y} />}

          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-muted-foreground">Distribución de escaños</p>
            <button onClick={() => { setSimMode(!simMode); setVotes({}); setVotoFinalizado(false); }}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${simMode?"bg-primary text-primary-foreground border-primary":"bg-transparent border-border text-muted-foreground hover:text-foreground"}`}>
              {simMode ? "✕ Salir del simulador" : "⚖ Simular votación"}
            </button>
          </div>

          {simMode && (
            <div className="bg-card border border-border rounded-xl p-4 mb-4">
              <div className="flex flex-wrap gap-2 mb-4 items-center">
                <span className="text-xs text-muted-foreground">Mayoría requerida:</span>
                {([{key:"simple",label:"Simple"},{key:"absoluta",label:"Absoluta"},{key:"tres_quintos",label:"3/5"},{key:"dos_tercios",label:"2/3"}] as const).map(m => (
                  <button key={m.key} onClick={() => setMajority(m.key)}
                    className={`px-3 py-1 text-xs rounded-lg border transition-all ${majority===m.key?"bg-primary text-primary-foreground border-primary":"bg-transparent border-border text-muted-foreground hover:text-foreground"}`}>
                    {m.label} ({m.key==="simple"?contra+abstencion+1:m.key==="absoluta"?Math.floor(total/2)+1:m.key==="tres_quintos"?Math.ceil(total*3/5):Math.ceil(total*2/3)})
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[{label:"A favor",value:favor,color:"text-green-500"},{label:"En contra",value:contra,color:"text-red-500"},{label:"Abstención",value:abstencion,color:"text-amber-500"},{label:"Sin votar",value:sinVotar,color:"text-muted-foreground"}].map(c => (
                  <div key={c.label} className="bg-muted/30 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground">{c.label}</p>
                    <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
                  </div>
                ))}
              </div>
              {hayEmpate && (
                <div className="flex items-center gap-2 mb-4 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <span className="text-xs font-medium text-blue-400">Voto dirimente (Presidencia):</span>
                  <button onClick={() => setPresidentialTieBreak("favor")}  className={`px-3 py-1 text-xs font-bold rounded transition-all ${presidentialTieBreak==="favor" ?"bg-green-600 text-white":"bg-muted text-muted-foreground"}`}>A favor</button>
                  <button onClick={() => setPresidentialTieBreak("contra")} className={`px-3 py-1 text-xs font-bold rounded transition-all ${presidentialTieBreak==="contra"?"bg-red-600 text-white"  :"bg-muted text-muted-foreground"}`}>En contra</button>
                </div>
              )}
              {!mostrarResultados ? (
                <button onClick={() => setVotoFinalizado(true)} className="w-full py-3 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 rounded-lg text-sm font-bold transition-all">
                  🔒 Finalizar votación y ver resultados (Faltan {sinVotar} escaños)
                </button>
              ) : (
                <div className={`rounded-lg p-3 text-center font-semibold text-sm ${(hayEmpate?apruebaPorEmpate:aprueba)?"bg-green-500/20 text-green-400 border border-green-500/30":"bg-red-500/20 text-red-400 border border-red-500/30"}`}>
                  <div className="flex flex-col gap-1">
                    {hayEmpate?apruebaPorEmpate
                      ?`✓ Aprobado por voto dirimente — ${favor+1} votos`
                      :`✗ Rechazado — Empate en ${favor} votos (voto dirimente negativo)`
                      :aprueba
                      ?`✓ Aprobado — ${favor} votos afirmativos (Umbral: ${umbral})`
                      :`✗ Rechazado — ${favor} votos (Faltan ${umbral-favor} para umbral de ${umbral})`}
                    {votoFinalizado && sinVotar>0 && (
                      <button onClick={() => setVotoFinalizado(false)} className="text-[10px] mt-2 underline opacity-50 hover:opacity-100">Reanudar votación</button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tabla partidos — 3 columnas */}
          <div className="border border-border rounded-xl overflow-hidden">
            <div className={`grid bg-muted/50 border-b border-border ${simMode?"grid-cols-[1fr_56px_130px]":"grid-cols-[1fr_56px_100px]"}`}>
              {(simMode?["Partido","Esc.","Voto"]:["Partido","Esc.","%"]).map((h,i) => (
                <div key={i} className={`px-3 py-2 text-xs font-medium text-muted-foreground ${i===0?"text-left":"text-right"}`}>{h}</div>
              ))}
            </div>
            {bloques.map(bl => {
              const bParties = currentParties.filter(p => p.bloque===bl);
              const bTotal   = bParties.reduce((s,p) => s+(tab==="sen"?p.sen:p.cam), 0);
              if (!bParties.length) return null;
              return (
                <div key={bl}>
                  <div
                    className={`px-3 py-1.5 border-b border-border text-xs font-semibold transition-colors ${!simMode?"cursor-pointer":""} ${!simMode&&activeFilter?.type==="bloque"&&activeFilter.value===bl?"bg-muted/60 text-foreground":"bg-muted/30 text-muted-foreground hover:bg-muted/50"}`}
                    onClick={e => { if(simMode)return; e.stopPropagation(); setActiveFilter(activeFilter?.type==="bloque"&&activeFilter.value===bl?null:{type:"bloque",value:bl}); }}>
                    {bl} · {bTotal} escaños ({Math.round(bTotal/total*100)}%)
                  </div>
                  {bParties.map(p => {
                    const n   = tab==="sen"?p.sen:p.cam;
                    const pct = n/total*100;
                    const voto = votes[p.sigla]??null;
                    const isAct = !simMode&&activeFilter?.type==="party"&&activeFilter.value===p.sigla;
                    return (
                      <div key={p.sigla}
                        className={`grid border-b border-border items-center ${simMode?"grid-cols-[1fr_56px_130px]":"grid-cols-[1fr_56px_100px]"} ${!simMode?"cursor-pointer hover:bg-muted/20":""} ${isAct?"bg-muted/40":""}`}
                        onClick={e => { if(simMode)return; e.stopPropagation(); setActiveFilter(isAct?null:{type:"party",value:p.sigla}); }}
                        data-testid={`party-row-${p.sigla}`}>
                        {/* Partido */}
                        <div className="px-3 py-2">
                          <PartyTooltip sigla={p.sigla} className="inline-block">
                            <div className="cursor-default flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
                              <div>
                                <p className="text-sm font-medium text-foreground leading-tight">{p.name}</p>
                                <p className="text-xs text-muted-foreground">{p.sigla}</p>
                              </div>
                            </div>
                          </PartyTooltip>
                        </div>
                        {/* Escaños */}
                        <div className="px-3 py-2 text-right text-sm font-semibold tabular-nums text-foreground">{n}</div>
                        {/* % barra + tooltip / botones voto */}
                        {simMode ? (
                          <div className="px-3 py-2 flex gap-1">
                            {([
                              {key:"favor",      label:"✓", active:"bg-green-600 text-white", inactive:"border-border text-muted-foreground hover:border-green-500 hover:text-green-500"},
                              {key:"abstencion", label:"—", active:"bg-amber-500 text-white",  inactive:"border-border text-muted-foreground hover:border-amber-500 hover:text-amber-500"},
                              {key:"contra",     label:"✗", active:"bg-red-600 text-white",    inactive:"border-border text-muted-foreground hover:border-red-500 hover:text-red-500"},
                            ] as const).map(btn => (
                              <button key={btn.key}
                                onClick={e => { e.stopPropagation(); setVotes(v => ({...v,[p.sigla]:v[p.sigla]===btn.key?null:btn.key})); }}
                                className={`flex-1 py-1 text-xs font-bold rounded border transition-all ${voto===btn.key?btn.active:`bg-transparent border ${btn.inactive}`}`}>
                                {btn.label}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="px-3 py-2 group relative">
                            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full" style={{ width:`${Math.min(pct*2,100)}%`, background:p.color }} />
                            </div>
                            <div className="absolute right-3 bottom-full mb-1.5 z-10 hidden group-hover:block pointer-events-none">
                              <div className="bg-popover border border-border rounded-md px-2 py-1 text-xs shadow-md whitespace-nowrap">
                                <span className="font-semibold">{pct.toFixed(1)}%</span>
                                <span className="text-muted-foreground ml-1">· {n}/{total} esc.</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ════════════════════ MODO CIRCUNSCRIPCIONES ════════════════════ */}
      {mode === "circunscripciones" && (
        <div className="flex flex-col lg:flex-row gap-4 items-start">

          {/* Panel mapa */}
          <div className="w-full lg:w-[300px] shrink-0 lg:sticky lg:top-4">
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
              <div className="px-4 pt-3 pb-2 border-b border-border">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Bloque ganador por provincia</span>
                  {mapSelected && (
                    <button onClick={() => setMapSelected(null)} className="text-[10px] text-muted-foreground hover:text-foreground underline">Deseleccionar</button>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                  {(["Gobierno","Independientes","Oposición"] as Bloque[]).map(bl => (
                    <div key={bl} className="flex items-center gap-1">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: BLOQUE_MAP_COLORS[bl] }} />
                      <span className="text-[10px] text-muted-foreground">{bl}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tooltip flotante */}
              <div className="px-4 py-2 min-h-[56px] border-b border-border/50">
                {mapTooltipData ? (
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-foreground">{mapTooltipData.name}</div>
                    <div className="text-muted-foreground">{mapTooltipData.totalSeats} escaños</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {mapTooltipData.partiesList.map(([p,n]) => {
                        const bg = PARTY_COLORS[p]||"#888";
                        const fg = contrastText(bg);
                        return <span key={p} className="px-1 py-0.5 rounded text-[10px] font-semibold" style={{ background:bg, color:fg }}>{p} {n}</span>;
                      })}
                    </div>
                  </div>
                ) : mapSelected ? (
                  <span className="text-xs text-muted-foreground italic">
                    Seleccionada: <span className="font-semibold text-foreground not-italic">{mapSelected}</span>
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground italic">Pasa el cursor o haz clic en una provincia</span>
                )}
              </div>

              <svg viewBox="0 0 1872.14 2509.59" xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto" style={{ display:"block", maxHeight:"65vh" }}>
                <path id="Isla_de_David" d="M814.59,480.66l-1.53-1.53-1.81-.76-2.29.86-3.53,1.15-4.39,1.5-2.07,1.75-3.02,3.66-2.39.64-6.2,2.07-5.41,3.02-3.82,1.91-3.5,2.7-3.82,3.18-3.34.64-3.66,1.59-.95,2.7-2.7.32-2.86-1.59-2.39-.64-3.18-1.91h-5.41l-2.55-.64-3.34,1.91-2.39,1.43-2.23,1.27-3.02-1.75-2.39-1.27-2.55.64-1.75,2.23-1.59,3.5-2.7,2.7h-2.7l-2.07-.95-2.86-.95-3.02-.48-3.02,1.11-3.02,1.11-3.18,2.39-4.14.48-4.3.8-2.86,2.86-2.23,4.61-3.18,4.61.64,5.73-1.43,3.18v7.48l-3.34,3.66-1.75,4.61,1.75,1.27-.64,2.7-2.07.8-5.25-1.43h-5.25l-3.02,2.07-.8,2.39-1.91,2.07-2.55,1.11h-5.73l-1.59-2.55-2.07-2.07-1.27-.64h-2.39l-1.59-3.34,1.11-2.39,1.59-2.7,1.27-2.86-1.27-1.75h-3.82l-2.86-1.59-2.23-1.75-2.07-.48-4.93.16-2.39,1.11-2.55,1.75-2.07,1.43-1.91.48-3.66.32-2.86-.8-3.5-1.43-.8-2.07v-1.91l.8-2.55v-5.09l-2.86-1.59-2.55-1.11-1.59-3.02-1.11-.95-3.18-1.91-1.91-1.11-2.7.8-2.07,1.75v3.66l-1.27,2.7-2.23,1.75.95,2.7-.8,1.43h-2.7l-3.82-.64-.95,1.59v7.95l-1.27.64-3.18.95-2.23,1.91-2.07,2.23h-6.05l-3.34-2.07-2.7.8-1.11-2.39-2.39-1.43-2.23-1.59h-1.75l-2.55-1.27h-6.52l-1.59-1.91-1.91-2.23h-2.7v-2.7l-.64-3.66.64-3.66v-1.43l-3.5-3.34h-5.73l-2.07-1.27h-5.25l-3.66-1.59-1.85-.16-1.81.95.95,2.1-1.15,2.1-2.77.57-5.35.57-2.58-1.43-1.62-3.15-3.82-1.43-5.06-2.77-4.58-3.05-1.82-4.36,3.73-3.28,4.87-.67,4.67.4,4.69-2.92,4.1-.53,6.59-1.05,4.49-2.96,1.62-6.2-.76-4.2-.57-3.05-2.39-3.34-2.86-4.01-4.87-3.63-3.82-2.39-5.35.29-7.54,1.91-2.29,2.77-5.44,2.58-5.92,1.15-2.67,3.82-5.35.19-4.87,2-3.15.57-1.83,1.01-2.37-1.68v-2.58l-.48-2.39,1.51-2.43,1.83-2.05,4.01-1.05,1.72-2.48,4.01-.19,1.81-1.53-1.07-2.16-3.7-2.52-.1-3.03-.79-4.17,2.58-2.47,1.75-3.22,5.63-2.39h3.15l12.38-6.52-.32-5.36-3.02-3.38-1.34-3.49.23-4.12,2.64-.26.31-4.39,4.38-4.74,1.95-2.29,1.95-.63,2.82.89,2.29-2.62,2.51-2.41,3.11.47,1.94-4.6,4.7-6.84,4.29,2.45,3.02,7.85-1.88,3.96-1.49,2.75-1.13,4.45.1,3.71,1.91,3.66,4.61,1.75,3.02.16,1.43-.32,2.07-1.43,2.39-.16.64,1.91,3.66,1.91,1.59,2.39.32,3.98,1.11.32,1.27-1.59,2.23-1.43h1.59l.32,3.02,3.5.64,2.39,3.02.64,3.66-3.82,3.5,3.66,3.98,1.11,4.45,1.91-2.07,1.27-.64h2.23l1.59-.95,2.55-2.7,2.39-.8,3.02,1.75,1.11,2.7-2.55,5.09.95,2.23-.16,3.66-3.66,2.07-.48,4.3,1.91-1.27,4.14-.32,5.09-1.59,1.91-2.23,3.18-2.7,3.02-.48,4.77-8.27-.32-2.39,1.91-2.7,2.7-.32.48-1.43-.32-3.18,2.86-4.3,1.27-3.18-1.11-5.89-1.43-2.23-2.86-1.43v-2.86l-1.27-2.25,1.11-4.75,4.45.48,3.02,2.39,2.86-.64.84-3.51,2.4-.92,2.52,1.26,3.66-1.15,3.55-.11,2.29,1.49,2.4.17,3.21-4.29,2.18-1.95,3.44.23,1.06-2.06,1.8-1.03,3.72-.7,1.89,5.27,1.38,2.28,5.28.17,2.89,5.95,1.53,1.84-.08,2.7-6.64,3.55,1.6,5.38,2.98.69,5.15-.69,1.36-2.19,4.63.82-1.75,3.66,1.75,1.43,3.82,1.91,2.23-1.43,3.18-.8,3.5-.48,3.34-.48,3.98-5.73,1.43-1.43,4.3-1.27h3.02l1.59,1.59v1.27l-1.59,2.7,2.55.8,2.23-1.27,2.55-2.23.64-3.18,3.02-3.66,2.39-2.09h6.05v-3.8l-1.91-1.27,3.34-5.25,2.07-1.43,3.18.16,3.5.48,3.34-.64,4.3-.8,2.39-4.3v-3.34l-.32-3.34,2.7-2.7,2.39-1.91,2.86,1.27,2.86-.16,3.5-1.11,3.02-.32,4.77-1.27,3.5.95,3.82-.16.95-3.98,1.91-.95,4.45-1.75,4.45-1.27,5.41-2.39,2.55,1.11,1.43-1.27,2.39-.64,3.98.64,4.45.16,3.18.32,2.55-1.27,2.55-.95-.8-7-2.39-4.3-1.27-3.98,4.3-3.66,3.66-3.34.8,2.7-1.91,3.18,2.23,3.82,1.43-.8,5.25-2.23,1.91-.48,3.18.95,1.59-.48,5.73-2.23h1.75l2.39,4.77,4.3,2.7,3.02,2.7,2.07-.95,1.91-1.75,1.59-.8,1.11.35,1.05-1.15,1.15-3.05,1.34-2.39,3.25-.19,2.1-1.05,1.91-.95,1.81-.1,2.67-.38,2.1-.67,2,.38,2.2,1.24.59,3.15,1.23.86,3.15,1.43,1.81,1.05,1.15,1.53-2,1.62-.57,2.48-.67,2.67,1.91,4.01,1.34,2.29h2.2l2.39.1,2.39,1.53,2.48,1.43.95,2.29,2.48,1.43,2.48,1.24,2.67,1.15,1.62.48,2.77-.95,1.91.29,1.43-.1,1.24-.48,1.34-1.62,1.53-1.24,1.15-2.67-.48-1.53-2-1.53-.95-1.81v-1.34l.76-1.81,1.24-1.81-.29-1.15-2-1.53s-1.05-.86.38-1.43,2.48-.86,2.48-.86l-.48-3.34-.1-2.29,2.96-4.01-2.96-4.87-2.77-4.3-2.2-2.39-3.15-2.67h-1.24l-1.91,2.2-1.34,1.15-6.3.48h-1.34l-.86-.95-.19-1.72,1.62-3.15-.57-5.44.48-1.91,1.43-1.43,1.62-2.58,2.48-7.73-4.3-7.06-2.86-3.34-2.86-3.53-2.2-1.97-1.53-.89-2.48-.67-2.86-2.29-.62-1.34.62-.95,2.77-.67,2.29-.95,1.15-4.49.57-1.53,3.34-.67,3.05-1.05,2.96-.76h2.1l3.53,3.53,3.15,2.2,2.86.48h6.59l2.86-.48,2.77-.48h1.34l1.72-2,3.34-1.24,2.77-.38,2.96-.19,2.58,1.81,1.15,3.34-.76.57-4.58.38-2.58.38-.86.95-.86,3.53.67,2.86,2,6.3,2.86,6.01,2.86,4.49,1.24.57,6.01-.48,4.58-.38,5.15-.1,2.2.1,2.96,1.05,2.86,1.53-.38,2.1-1.72.76-8.4.95-.95,1.05,2.77,1.72,3.82,1.91,2.86.76,3.63.1,1.43,2.1v5.44l-1.62,4.96-.95,4.49,1.53,2.29.57,2.86-1.05,4.2-1.34,3.34.72,4.96,7.3,4.49,7.25,3.34-.95.57-.1,1.43-.48,3.72-.38,2.58.76,2.77,1.53,3.44,2.29,4.39,1.62,4.39,2.86,5.92,2.77,1.24,4.87,2.29,2.85,1.81,1.07-.1,1.53-2.1,1.62-1.24,2.77.29,1.81.29.95-1.24,1.24-2.77,2.67-.57,1.24,1.43,3.15,4.68,3.34,4.87,4.96,7.64,2.2,2.29,4.1.38,1.05,1.05-.57,3.63-1.81,2.58-2.77,2.58-1.24,2.1.57,3.15.95,3.34-1.43,2.29-.95,2.77-1.62,3.82-1.43,2.39.38,4.77-2.67,2.77-2,.67-6.3-3.15-3.91-2.1-1.53-1.15-4.68-3.34-1.91-.76-2.48.29-4.68.95-2.2.38-1.53-.48-2.67-.76-2.77-.76-1.43-.57-3.15.57-2.96.29h-2.77l-2.2.29-2.2.29-3.15-1.34-3.72-1.43-1.91-.19-2.77.86-1.81.95-1.34,2.77-.86,3.34v1.91l-1.91.48-2.29.76-2,1.15-1.91,1.34-1.62.29-2.2.1-4.3.29-2.48.1-2.39.76-2.48,1.05-1.72-.86-1.91-1.05-2.96-1.24-3.25-1.43-2.96-1.34-3.63-1.62-1.91.29h-3.25l-3.53-.1h-3.53l-4.1-.1-2.39-.29-2.58-1.43-4.49-2.58-3.15-.86-1.15.19-.46,1.05v1.24l-.97,1.72-1.62.95-1.15-.95-3.15-1.91-2.39-1.43-2.29-.57-1.81.19-2.39.38-2.2-.57-1.53-.95-2.58-.67-2.86,3.44-1.34.48-2.86-.76-2.67.48-2.58,1.34-1.24,1.34-.67,3.72-1.24,2.29-2.48,2.29-2,2.1-6.2,2.1.05-.03Z" style={{ fill: mapFillFor("Isla_de_David") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Isla_de_David")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Isla_de_David")} />
                <path id="Ventura" d="M1127.97,442.58l.48,1.43,3.02,5.73,3.02,2.07,1.59,2.07v2.55l3.5,5.73,3.98,5.57,1.59,5.25,2.86,8.75,1.43,4.45,3.18,8.43.8,4.45v5.09l-1.43,3.18-2.39,1.27-2.86-1.59-2.55,3.18-4.3,2.23-2.7.95-3.18,15.59-1.75,1.75-5.73,2.07-2.55,1.59-1.75,4.61-3.02,3.34-1.11,2.7-4.93,1.91-3.82,2.23.16,6.2s.64,2.39-3.18,1.27c-3.82-1.11-5.89-4.45-5.89-4.45l-2.7,2.07-5.57-1.75h-11.77l-3.18,2.55h-2.86l-2.23-1.91-4.14,1.75-5.57,2.05-4.14.82-3.02-2.86-2.39-3.82-2.55-1.27-6.2.95-5.41.48-4.14-1.43s-1.75-1.59-4.3-2.55l-2.55-.95-5.89.32-3.5,2.23-2.23,1.75-4.45.32-3.82.32-2.7-.32-3.66-.48-4.14-1.43-3.82-.48-1.91-.16-1.91,1.43-3.18.16-2.7-2.39-4.14.32-3.34-1.91-4.3,2.55-1.75.8-3.98-1.91-7.32,3.02-3.02,2.07-7.16.95h-2.7l-5.89-2.39-4.14-.8-4.3-.8-10.5.8-6.68.95h-5.57l-7.64.48-3.66-1.59-5.57-3.02-4.14-.95-7,1.27-4.14.48h-9.86l-6.05-.8-4.3-1.91-7-2.55-6.84-2.23-3.18-7-2.23-3.98-2.7.8-3.02.16-3.5-1.43v-1.91l.8-4.14v-2.39l-.8-2.55-2.55-3.18-2.86-2.86h-2.86l-3.02.16-4.3-2.23-2.07-1.43-.95-2.7-2.7-3.18-1.43-2.7-.64-6.2.8-1.91,3.18-.95,2.86-1.27,2.23-4.93.67-1.91v-2l1.81-.57,4.39-1.53,2-2.1,2.48-2.29,1.24-2.29.67-3.72,1.24-1.34,2.58-1.34,2.67-.48,2.86.76,1.34-.48,2.86-3.44,2.58.67,1.53.95,2.2.57,2.39-.38,1.81-.19,2.29.57,2.39,1.43,3.15,1.91,1.15.95,1.62-.95.97-1.72v-1.24l.46-1.05,1.15-.19,3.15.86,4.49,2.58,2.58,1.43,2.39.29,4.1.1h3.53l3.53.1h3.25l1.91-.29,3.63,1.62,2.96,1.34,3.25,1.43,2.96,1.24,1.91,1.05,1.72.86,2.48-1.05,2.39-.76,2.48-.1,4.3-.29,2.2-.1,1.62-.29,1.91-1.34,2-1.15,2.29-.76,1.91-.48v-1.91l.86-3.34,1.34-2.77,1.81-.95,2.77-.86,1.91.19,3.72,1.43,3.15,1.34,2.2-.29,2.2-.29h2.77l2.96-.29,3.15-.57,1.43.57,2.77.76,2.67.76,1.53.48,2.2-.38,4.68-.95,2.48-.29,1.91.76,4.68,3.34,1.53,1.15,3.91,2.1,2.96,1.43,3.34,1.72,2-.67,2.67-2.77-.38-4.77,1.43-2.39,1.62-3.82.95-2.77,1.43-2.29-.95-3.34-.57-3.15,1.24-2.1,2.77-2.58,1.81-2.58.57-3.63-1.05-1.05-4.1-.38-2.2-2.29-4.96-7.64-3.34-4.87-3.15-4.68-1.24-1.43-2.67.57-1.24,2.77-.95,1.24-1.81-.29-2.77-.29-1.62,1.24-1.53,2.1-1.07.1-2.85-1.81-4.87-2.29-2.77-1.24-2.86-5.92-1.62-4.39-2.29-4.39-1.53-3.44-.76-2.77.38-2.58.48-3.72.1-1.43.95-.57,1.72.76,2.39.19,3.82.38,3.82.1,1.15-1.43.29-2.96,1.91-1.43,1.62-1.24.1-1.91-.86-3.91-2.86-3.53-2-1.15-2.2-2-.95-2.39-.57-5.63-.76-4.87.1-3.05,2.39-2.58,3.82-2.58,4.3-2.96,5.25-4.68,1.91.76,1.62.67,1.34.9h7.45l1.15,1.49,2.67-.86,1.81-.63,1.81,1.1,4.3,2.67,3.25,2.77.38,4.01,2.1.86.67-2.96,3.63-.95,2.96-.67,1.34-2.96,3.44-.95,2.2-.1,2.77,2.67,1.81,1.05,2.48.29,5.92.1,4.39-.1,2.2-1.62.57-2.48,1.72-3.53,1.43-1.91,1.62-.95,3.72.1,1.91-.67.86-2.39-.1-2.67,7.25-3.44,9.74-5.15,2.67-3.05,4.2-4.45,1.62,1.11,1.34,1.72,1.72-.38,1.53-1.43,2.48-1.02h4.58l2.67.54,1.81,1.05,2.96,2.1,2.1.19,2.77-.29,1.91-1.24.86-3.53,1.34-2.2,4.77-1.24h2.29l1.53.67h1.34l1.81-.67,2.1-1.15,2.2-1.53,2.58-1.43,2.39-.76,2.58-1.05,1.24-1.43s-.48-.57.38-2.77l.86-2.2,1.05-1.15,1.62-1.62.76-.95h.86l1.62.38,1.72-.38,2.1-1.05,1.53-1.72.95-.48,1.53-.67h4.49l1.53.86,5.15,5.44,1.15.95h1.81l3.15-.48,3.25.67,2.2,1.43,1.53,1.81,1.53.76,4.77-1.15,3.44-.19,1.05.29,2.58,3.53,1.81.57,4.39-.1,3.91-.29,1.62.19,6.01,12.5,9.26,1.34.48,2.96,4.77.19,3.34,1.72,2.67,3.53,1.72,3.05,10.4-.76,1.62,1.53h4.68l3.44,1.15,1.24,2.86,6.11,5.58-4.68,10.94-1.72,11.84-5.15.95-6.97.57-8.88.76-2.67,1.05-3.15,3.15-3.91,4.96-3.25,6.11-2.67,4.3-3.63,2.67-6.97,4.1-3.53,1.91-5.15-.57-5.73-1.53h-3.05l-3.25.86-3.53,3.05-3.34,2.67-2.39,1.53-2.48,2-3.05,2.48-2.96,2.96-1.81,2-5.82,4.96-4.68,4.39-4.77,3.63-4.2,2.77-7.83,6.3-5.35,4.58-3.82,3.53.67,1.81-.08.1ZM1137.7,551.11l1.24-2.86-.62-3.34,1.19-2.67-.91-1.24-5.01,1.43-2.39,2.2-1.05,2.86-.76,2.48,1.34,2.2,2.29.86,2.39-.48,2.29-1.43h0Z" style={{ fill: mapFillFor("Ventura") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Ventura")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Ventura")} />
                <path id="Gatos" d="M1153.42,504.15v-5.09l-.8-4.45-3.18-8.43-1.43-4.45-2.86-8.75-1.59-5.25-3.98-5.57-3.5-5.73v-2.55l-1.59-2.07-3.02-2.07-3.02-5.73-1.15-3.25,3.82-3.53,5.35-4.58,7.83-6.3,4.2-2.77,4.77-3.63,4.68-4.39,5.82-4.96,1.81-2,2.96-2.96,3.05-2.48,2.48-2,2.39-1.53,3.34-2.67,3.53-3.05,3.25-.86h3.05l5.73,1.53,5.15.57,3.53-1.91,6.97-4.1,3.63-2.67,2.67-4.3,3.25-6.11,3.91-4.96,3.15-3.15,2.67-1.05,8.88-.76,6.97-.57,5.15-.95,1.72-11.84,4.68-10.94h1.64l4.31-1.81,4.88-.66,2.91-3,3.28-3.94,2.63-2.91,1.5-3.84-.66-1.5-1.88-1.88-1.5-1.88-.84-4.59.66-2.44,1.5-1.78,1.03-3.09-.19-2.72,1.22-1.13.09-2.53-.28-2.25,2.72-1.59,1.31-.28,2.53-1.59h1.88l6.28,2.81,2.44.09,2.72-1.16h2.72l2.54.95,3.15.86,2.48-.76,1.05-1.05,4.39,2.48,1.72,4.68,1.05,3.25,4.01,2,.95,2.2-.19,2.39-1.53,1.62-3.15,2v1.43l1.91,2.67.57,2-2.86,4.58-6.68,7.25-2.96.48-2.48,1.05-.98,2.29-1.22.19-2.1-2.29-2.2-.86-1.34,1.05-.48,2.2.76,2c.76,2,1.05,3.25,1.05,3.25l-.29,3.44.57,1.53,2.86.76,2.77.57,3.34.1h4.87l4.01-.38,2.67-.57,3.05.95,2.77,1.15,2.77.48,3.63,1.34,2.86,1.34,4.01.48,2.39-.38,2.2-.95,3.91-2,2.2-.95,3.44-.48,3.44,1.15,4.96.38,4.39,1.05,4.49.86,5.73,1.24,4.87.48,3.72.48,1.62,1.81,2.48.86,1.91,1.24,3.05-.38,2.39-.57.48-3.72v-2.67l-.48-2.86-1.05-1.53-1.34-1.72-1.81-2.67-1.43-2.29-.76-1.34-1.81-.95-2.86.52-3.34-.52-1.05-1.24.57-1.81,1.81-3.34,1.81-2.29,2.1-2.1,2.39-1.05h6.2l1.24,1.43.76,5.92,1.34,5,1.34,2.82,1.93,2.96,1.31,2.1-.29,1.81-1.03,4.77-1.17,5.06-1.43,3.63-1.53,3.34-1.81,2.77-1.43,2.39-.86,3.05.19,4.1-.1,2.29-.95,3.91-.76,2.77.57,3.82.86,6.01.57,4.77,1.81,2.96,2.2,3.05,3.34,2.58,1.91,1.72,3.34.57,2.77-.57,4.58-.48,5.06,1.62,4.77,3.34,3.15,2.48-.1,1.34-1.81,1.72-3.25,1.24-2.67.57-2.96-.95-2.48-1.43-3.05-1.72-1.72-1.43h-1.53l-2,1.81.19,2.96-1.34,1.24-.95,3.34,1.05,4.58,2.96,6.4,1.81,4.01,1.81,2.1,1.34,1.05,3.72,2.86,2.58,3.15-.19,5.54-1.53,2.1-4.1,3.34-4.87,2.2-1.81,1.72-.76,2.96.67,3.53-.67,2.67-1.34,1.91-2.58.95-4.3,1.24-4.49,1.15-3.72,2.39-4.77,5.25-7.16,6.97-.67,1.81-.1,3.91-.67,2.48-1.24,2.2-4.39,3.53-3.15,1.91-2.67,2.48-.95,2.29-.19,3.53-.95,2.67-.57,2.48-.29,4.49s-.38,1.72-2.48,4.49-3.05,3.34-3.05,3.34l-2.58,3.63-1.91,3.15-.86,4.3-.48,6.59.1,3.05.86,1.05,2.48-.38,1.81-.86,3.53-3.53,4.3-3.05,3.34-1.62,1.91.38,2.58,1.91,1.81-.38,2-2.1.57-2.1-.19-2.1-.86-2.1-.86-3.05.48-2.77,1.24-2.86,1.24-2.77,2.29-5.44,3.25-6.87,1.81-4.39,1.72-5.35,2.58-8.88.76-2.96,1.15-3.15,1.05-1.72,1.43-1.72.95-.67,1.62-.57,3.91-.95,3.27-.76,3.79-.95,4.77-.76,1.34-.95v-1.53l1.15-2.77.76-2,1.34-2.2,1.72-.67,2.1-.38,4.01.19,3.15.95,2.77.95,3.34.67,1.81-.1,2.86-.95,1.72-.19,1.81,1.05,1.91-.29,1.91-2.29.67-3.63.57-2.77.67-2.2v-1.34l-1.53-2.29-.67-1.24-.76-2.67-.38-3.63.29-3.15-.48-2.1-.95-3.44-1.62-3.34-1.05-3.82.95-1.43,1.15-2.48-.86-1.81-.95-1.34-2-.57-2.2-2-2.1-1.81-1.24-2.58.19-1.72.76-.38h1.62l4.1,1.05,1.91-.19,3.82-.38h3.34l2.86.38,2.77,1.24,2.29,2.29.38,2.1-.29,2.29-.95,5.44-1.05,2.2-1.72,1.34-1.34,1.91v2.86l1.05,4.1,1.72,1.15.76,2.39,2.1,2.39,1.24.95,2.77-.95h2.86l1.81,1.53,2.29,3.63,2.2,5.82.95,3.82-1.24,1.62-1.53,1.43h-1.34l-1.53-1.15-1.15-.48-1.53.67-2.2,2.77-1.24,1.81h-1.15s.57-.67-.95.29-1.91,4.2-1.91,4.2l-2.1,3.82-2.29,1.81-.57,3.15-.76,1.62-2.67,7.54-.86,3.05-.76,5.06v4.2l2.39,5.92,2,4.3,1.72,4.1,2.77,2.39,9.93.76,2.67.38,2,1.91,2.39,3.05,2.29,4.01,2.77,4.58,2.29,3.15,2.39,3.25,1.34,1.53-1.81,7.45-.76,4.3-1.53,3.53-1.72,1.43-1.62-.38-1.24-.86-2-2-3.44-3.53-4.1-3.82-1.62-.67-1.53.19-2.48,1-2.39.62s-.86.38-1.72,2.67,2.67,3.63,2.67,3.63l1.34,2.67,1.05,5.35,1.81,5.82,1.62,5.54,1.62,4.68,1.43,2.48,2.29,2.2,3.15,1.62,3.34,2.29,2.58,3.72.29,4.68-.1,3.44,1.05,4.49,1.05,3.91,1.05,1.24,1.72,3.82-.95,2-3.82,1.24-3.34,2.77-1.24,1.43-1.81.95-1.72.29-1.62-.29-1.34.76,1.15,3.05,2.58,2.39.48,2.29-.95,2.67-1.15,3.25-1.05,1.43h-1.62l-1.81-1.05h-3.44l-1.15-.48s-.57,0-1.34-1.81c-.76-1.81.48-3.53.48-3.53l.38-1.81-.29-2.2-.48-1.53-.95-2.48,1.24-1.81,1.81-.95,1.15-.67,2.48-1.34,2.48-1.43,2.39-1.15,1.62-1.05.76-.95.57-1.34.86-.95,2-.38.48-3.63v-5.63l-1.72-1.81-2.77-1.81-2.96-2.86-3.34-1.43-4.1-1.34-4.01-1.81-4.87-2.48h-3.72l-3.63,2.1-1.53,2.67.95,2.58,2.67,6.97,2,4.49,1.15,5.92v4.2l-1.15,5.73-2,4.3-2,.48-1.24-1.24-.67-1.68-.76-2.23-1.34-4.77-1.24-4.01-1.34-1.91-1.53-.86h-5.54l-2-.86-1.81-1.15-1.72-3.91-2.29-5.06-2-4.96-1.72-5.25-.76-3.25-1.53-4.77-.38-2.2v-1.62l-1.15-.86-.86-2.77-1.34-2.96-3.15-5.35-1.24-2.39-2.96-5.06-1.81-.76-2.48-.76-1.81.29-1.43,2.96-1.05,1.05-2.29-.38-3.82,2.2-2.86,3.05,1.05,4.77-2.86,1.81-2.48-.38-1.72-1.05-2-1.82h-2.86l-2-2.39-2.1-3.25-1.24-2.58-.95-2.2v-1.53l-.86-3.53-1.43-1.24-2.2,1.05-3.82,2.1-1.72,1.81-2.39,1.91-2.77,2.2-2.1,1.05-3.44.57-2.58.67-2.39,1.24-.86,1.43.76,4.49,1.53,4.29,1.53,3.53.86,3.91v7.06l-1.05,4.01v7.06l-.48,3.82-1.05,1.62-1.15,1.34h-1.72l-1.24-.67-2.1-.76-2.39-1.15-1.81-1.34-.48-1.72-1.62-5.15-1.05-1.43-1.05-1.05-2.86-2.2-.76-1.15-1.05-3.25-.95-1.91-1.15-.95-1.72-.48-2.77.48h-2.39l-1.91-1.43-2.48-3.05.1-1.62.57-2.58,1.81-5.25,1.53-2.96,1.91-5.82,1.34-1.62.76-2.96.86-3.15-.29-2.1-1.05-1.15-.95-2.77v-1.34l.38-2.42,1.05-3.02.67-4.96.86-4.87.67-2.39,1.34-2.67,1.15-2.2.38-1.24-.57-2.86-.76-3.44-.86-5.06.57-2.39.48-3.15,1.34-2.48,3.44-7.16,2.67-6.11,1.24-2.77-.38-1.72-2.39-.29-3.91,1.43-3.63,7.16-3.91,1.91h-4.77l-4.87.1-3.05-.95-1.34-4.39-1.81-6.59-.67-2.96-1.62-1.34-2.2-.19-2.96.91-2.58,1.19-1.43,2.96v12.31l-1.62,5.15h-3.25l-3.72-2-2.58-2.29-1.24-3.44-.57-2.2v-2.67l-.38-2.77v-4.01l.19-3.15.19-5.15.57-3.34v-3.34l-4.1-1.34-1.81.38-1.34-.19-.76-1.05-3.05-2.96-1.53-1.15-2.48.57-2.77-.76-3.91-1.05-6.2-1.34h-2l-3.82,1.62-1.34,6.11-8.4,14.03-2,.95-1.91.38-1.62-.76-.48-1.72.38-2,1.34-3.72,1.81-5.06.95-2.1-2.29-.67h-2.86l-1.62,1.43-1.53,2.58-1.62.67h-2.29l.38,4.39v7.83h-4.96l-4.77,1.05-4.87.48-5.06-3.34-3.05-.48-3.72.86h-2.67l-6.3,1.72-3.15.57-3.91.95-3.15.57-1.43-.1-3.25-.48h-1.81l-4.39,1.24-3.63,1.62-7.16,2.48-1.08.57h-.01ZM1184.95,563.14l1.24-4.49v-2.67l-2.48-4.2-2.1-3.05-3.91.76-4.68,1.91-2,2.96-.67,3.4-1.24,1.27-4.01,1.24-2.1-.1v1.43l1.53,2.2,2.58,1.15,3.25,2,2.67.86,1.57,1.81,1.29,1.81h1.53l1.53-2.48-.1-2.58.19-1.72.95-.76,1.15.38.95,1.62,1.62-.76,1.24-2h0ZM1183.52,633.68l3.15-.86,1.72-1.62,1.62-.86v-7.45l-2.58-2.48-2.1-1.15-1.81-.38-2.67,1.34-2.86,2-2.96,1.72-4.1.95h-3.91l-2.48,2.67-2.58,2.48-1.53,2.29v2.48l1.72,2.61,2.1,2.06.76,1.43.38,3.05v3.15l.57,5.06.67,4.3.38,2.96,2,1.05,2.86-2.2,1.81-2,1.53.67,1.34.86,3.34-2.48,1.81-2.58,1.72-4.49,1.62-3.63,2.2-2.67-.38-3.53-2.29-3.34-1.05-1.43v.02ZM1273.05,483.24h-1.62l-2,.48-2.39,1.05-2.1,1.15-4.49.57-1.72-.29-2.39-.95h-2.1l-2,2.29-2.39,1.91-3.25,3.44-.48,2.48,1.34,2.48,1.91,2.58.48,3.44v4.01l-.95,6.01-1.05,6.87-1.43,5.44-2,4.3-1.91,3.44-3.05,3.91-2.77,5.54-.95,3.82.48,2.67,2,3.91,1.15,2.77,3.44,2.29,3.44,3.25,1.34,2.96,1.72,5.54,1.53,6.63.38,4.44-.86,3.25-1.24,2.48-2.58,2.67-1.05,1.62v.86l1.34,1.34,1.81.86.95.48-.1,3.82-.29,3.82-1.15,3.63-.76,3.05-.95,3.91-.86,4.01.57,1.72,2.58,3.44,1.72,2.39,2,1.34,2.29.48,1.43,1.05v2.58l-1.05,1.53-1.71,2.86v2.61l-1.83,2.45-1.91,3.05-.95,1.53.67,2.48,2.39,2.1,2.39-1.53,1.81-1.15,1.91-1.24,2.2-1.53,1.43-2.2,3.15-.86,2.96-.1,1.43,1.34,2.1,2.77,2.86-.76,2.39-1.34.19-1.43v-1.34l-1.43-.48-1.81-1.15-2.29-2.2-.86-2.48.86-1.81,1.53-2.58,1.15-1.24,2.29.48,1.81-4.01.19-2.77.48-1.53,1.81-4.3,1.62-.67,2.86,2.2,1.81.1,2.29,2.86,2.29,2.96h3.72l2-.57v-1.43l-2.67-1.34-2.77-2.86-1.34-1.72.67-4.2.67-2.2v-1.24l-1.24-2.48-3.53-2.67-1.81-2.67-.95-6.11v-5.54l-1.24-2.96-.48-2.86-.76-2.86-1.91-.76-2.2-2.1-2.1-.76h-4.68l-3.34-1.43-1.91-1.43-1.05-2.58-2-2-.67-4.1.57-1.91,2.58-7.39,3.63-9.98,2.48-5.44-.19-1.72-3.87-.57-1.19-.95-2-2.67-2.67-2.86-.86-3.63.76-5.73.95-11.26.67-6.11.95-6.11,1.81-3.25,5.06-5.25,3.25-4.1-.38-2v-.05ZM1426.35,672.24l-.19,1.81,1.24,2.29v2.48l-1.62,1.43-1.72-.86-.86-1.15-2.77-3.05-2.77-1.91-2.1-1.05h-1.34l-1.53,1.24.1,1.81,1.53,1.62,1.81,2.2,1.53,4.1.38,2.96-1.72,4.39-2.2,2.96-1.62,1.62-2.39-.1-2-.19h-2.1l-1.91,1.53-1.15,1.81v2l.38.67,1.05.48,1.24.48,1.91.95v1.72l-.48,3.05.67,1.81.76,1.53.57,4.01-2.48,3.53-2.2,2.1-2.58,2.1-3.05,3.44-2.39.76-3.44.38-1.81,1.24-3.53,4.58-3.53,3.72-2.86,3.44-2.39,1.24-.95,2.2-.29,3.91-1.24,4.1-1.62,2.86-3.05,4.39-2.96,2.67-1.05,2.86-4.1,4.2-1.24.86-3.15,3.05-2.48,1.81-2.48,1.24-3.91,3.63-.57,1.62.76,1.05,2.29,1.53,2.58.95,3.82,1.15,1.81.76v1.62l-.48,2.58-1.91,2.67-1.72.95-3.72.86c-3.72.86-3.53,1.43-3.53,1.43l-3.15,1.91-3.63,3.05-3.44,2.58-2.48.29-3.91.1-2.1,1.53,1.62,2.96,3.25,3.82,2.2,1.81,4.49,2.29,4.58-1.34,4.68-.57,2.48-1.43,1.24-2.67,1.91-4.49,4.77-3.91,1.91-2.39,3.44-2.48,2.48-2.58,4.87-4.39,2.39-2.1,2.86-2.48,4.58-5.25,3.82-.86,4.58-1.53,2-2.48,2.58-2.39,2.39-1.72,2.58-2,3.91-4.3,4.3-4.87.95-2.29.67-2.58-1.72-2.96-.48-2.67v-2.77l.86-4.1,1.15-4.87,1.81-4.58,4.01-5.35,4.3-5.44,3.63-4.49,2-3.82.67-3.15,2.58-4.49,2.39-2.67,6.01-6.78,3.44-4.2,2.29-3.72v-4.3l-2.48-3.34-3.63-2.77-5.06-2.77-2.77-2.1-4.3-2.1h-.76v.08ZM1259.31,815.42h-2.1v1.34l.67,1.91,2.1,1.62,2.77,2.1,3.25,1.43,3.25,1.34,3.91,2.1,2.2,1.72,1.15,2.58.76,2.86,2.1,2.1,1.81.95,3.15.76,2.58.95,1.53-.86,1.91-1.53,2.48-1.62,1.53-1.72,1.15-1.15,3.15-.76,3.34-1.62.57-1.72-.57-1.05-3.15-.76-1.91.67-2.67,2.58-1.15,1.72-2.29,1.15-1.81.48-.95-.38-1.81-1.34-1.34-2.29-1.43-3.15-2.1-1.81-3.53-1.05-2.86-.57-3.91-.67-2.77-.76-2.96-1.15-1.72-1.43-2.48-2.1-1.81-.86h-.04ZM1225.8,842.72h2.86l3.44-.48,4.87-.67.95-1.15v-2.29l-1.34-1.62-3.25-1.62-2.1-.95-2.48-1.72-1.91-2.58-1.05-4.77-1.72-.95-7.92.67-2.48-.67h-3.82l-4.39-.57-3.63,1.43-3.63,1.72-6.2,2.67-2.2,2-.76,2.67,1.91,1.34,4.87,2.29,6.59,1.24,4.58,2,2.48,2.39,3.05,3.05,1.53-.38,2.67-2.67,3.34-.76,4.3.1,1.43.29h0Z" style={{ fill: mapFillFor("Gatos") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Gatos")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Gatos")} />
                <path id="Fuenlabrada" d="M865.37,309.8l-.57-2.29-1.43-2.67-1.81-1.24-2.39-1.91-3.25-1.53-1.53-.67-1.24-2-1.72-2.67-.64-1.62-.78-1.97-.54-1.31v-.78l1.01-.89,1.37-.36h1.91l.6-.78.12-1.91.12-1.67,1.67-1.61,2.15-1.49.84-.95v-2.09l-.24-3.1,1.25-1.49,1.07-.72,3.22-.48,2.45-.36,1.61-.48,2.27-.72,1.31-.36.89-1.55.66-2.68,1.37-2.68.78-1.55,1.19-.66,2.62-.84h2.27l2.03-1.43,1.25-1.37,1.85-.42,1.31-1.07,3.76-2.98,1.07-.6,7.22-.78,1.61-.42,1.79-.78,3.04-1.85,2.33-2.27,2.45-3.1,2.74-3.52,1.55-2.27,1.55-2.68.78-2.62,1.13-4.89v-3.64l-.95-6.03.3-2.45,1.75-3.34v-2.21l-1.69-3.52-1.85-3.82.36-1.97,3.52-2.92,4.36-1.43,1.67.54,3.04,2.45.84.42,3.34-1.25,1.91.18,1.25,1.01,2.09-.3h1.43l.6.6,2.03,2.15,1.97,1.55,2.27,1.13,1.19.24,1.13-.24,1.43-2.33-.3-3.28v-1.73l1.01-.78,1.55-.06,1.19-1.01,1.85-2.21.72-1.85-.3-2.57.3-.95,1.91-2.33.3-1.85-1.31-3.58-.89-2.62-.84-2.33-.3-1.43.72-1.73.6-1.55-4.59-3.16-.42-1.01.72-2.15,1.85-5.19,1.07-.3h5.13l2.92,2.03,6.38,4.06,1.37.36,3.1-.24,1.31,1.25,1.19,1.73,1.79,1.61,2.21,1.25,1.25.78.36,1.55-1.19,1.79-1.91,1.13.06,2.27,1.73,1.55.95.84,1.13,1.79,3.34,1.25,2.86-.24,6.86-.42,3.34-.24h1.19l2.62.95,2.21.6,4.36-.24,2.92.6,3.4,1.13,1.25.66,1.43-.48,4.41-6.14,2.92-.42,1.31-3.46.6-3.1-.24-2.39.24-1.19,3.46-1.19.89.3,2.57,2.45,3.58,1.43,2.27.66,1.49-.12,1.07-1.79,1.25-1.79,1.73-.48,1.31.48.78,2.33,1.55.36,1.91-.48.84.89,1.13,2.51,2.45.18,1.37-1.01,1.25-4.71-.54-2.92-.72-2.74-.18-2.68.36-2.86.48-2.27,1.25-2.33,4.41-6.2.89-1.19v-6.09l.54-1.73,2.45-.72,4-.54,3.88.42,3.52.6,1.43.42.95-.18,1.19-1.25.36-2.15-2.27-3.76-.6-1.91.18-2.62.6-2.74-1.13-4.71.12-1.85,1.19-3.7-.54-3.4-1.37-3.46-1.91-5.43.12-2.51.72-4.06.72-1.19,6.98-.6,2.33,1.37,1.49.42,6.56-.54,2.03,1.43,1.79,2.15-.72,2.45-.78,1.55,2.03.78,1.55-.12,2.39-2.33,2.98-.78,2.68-.24.6-2.03.42-3.82.54-.89,2.68.95,1.37.24,3.1-1.19h2.21l4.83,2.51,3.1.78,5.37-.84,4.41,5.19,2.21.42,2.33.3,3.7.42h4.18l3.52,1.07,3.94,2.09,1.79,1.49,2.57.36,3.94-.36,1.97-.06,1.13-1.91.89-1.97,1.25-.36,1.91-.12,2.51-.36,2.33,1.13,5.73,2.33,4.47,1.67.89.3h1.01l.42-2.74.48-2.33,1.37-.54,1.61-.84,1.67.89,3.16,1.79,4.18.84,3.58.89,1.97,2.92,1.19,1.25,1.19.54,2.15.72,1.85-.06,1.79-.12,1.43-1.37,1.37-2.45v-2.62l-1.07-3.22-.12-1.67,1.49-2.03,2.27-1.85,2.33-2.09,1.37-2.45,1.13-2.8.54-2.21,1.67-1.13h3.04l1.73.78.42,1.61-.72,3.22-1.31,5.13-.36,2.98.54,2.51,1.07,1.37,1.49.42,2.62-1.25.84-.54,1.01.24.48.84.42,2.03.42,1.37,1.61.78,1.31.42,1.79-.3,1.61-.89,1.37-1.61.89-2.51-.72-2.98-1.91-2.09-2.51-1.97-.95-1.91-.42-4.24.12-2.39.3-3.64-.54-2.09-.3-2.15.95-2.03,2.57-2.8,4.36-4.95,1.25-1.67,1.31-.3h1.19l.89.78,1.07,1.79.72,1.43.95,1.31,2.09.24h1.61l1.61-1.61,2.68-2.98,1.43-1.43,1.37-.78,1.85-.48,3.22-.48,1.25-.3,1.43-.84h2.92l1.13.54,1.91,2.27,1.67,1.97,1.91,1.43,2.15.66,2.27,1.25.36,1.73v11.87l-.89,2.74-1.31,1.79-.84,2.45.42,1.67,1.13,1.73,1.97.84,1.25.95v.48l-.95,1.55-1.79,2.62-.66,3.7.42,1.01,1.97.72,4.18-.84,2.03-1.19,1.79-.12,2.68,2.98.89,2.27,1.37.54,1.85.12,3.34-.95,4.18-1.31,3.1.66,3.28,1.73,1.91,1.67.84,2.15-.84,4.24-.95,3.04-2.33,3.88-1.85,3.04-1.97,2.86-2.8,4.18-5.91,14.2-.3,1.31,1.01,11.34-.89,2.98.48,2.45.95,2.21,4.47,1.49,1.91.84.78,1.97.48,2.27,1.97,2.27,2.45,2.03,2.15.48,1.19,1.85.54,3.16,4.53,11.63,2.39.78,1.91,1.13,2.39,1.61s1.31.24,2.57.06.66-2.21.66-2.21l-1.07-1.85-2.09-2.03-1.55-.84-.6-1.55,1.49-1.13.89-1.91-.66-3.4-2.51-2.45-2.15-2.27-.3-2.8.6-1.49,1.91-1.91,1.97-.24.72,1.55.78.6,1.61.48,2.03-.3,2.8-1.49,1.79-1.91,1.25-3.1.89-2.03,1.13-.89,2.86-1.19,1.73-.36.95-2.21.66-2.21.6-1.67.89-1.73,1.37-.89,1.91-.54,1.59-.36,1.99-.06.3.66-1.91,1.91-1.61,2.03-.24,2.15.42,1.91.06,1.55.48,1.79,1.19,1.73,1.97,2.45.78,1.25,1.01,2.74.6,1.85,1.19.95.6.42,1.73-.48,1.43-2.74.48-4.24.84-3.22,1.13-2.45v-4.47l.36-.54.54.54.48,1.67.48,2.68.72,1.37,1.07,1.97.36,1.97-.66,1.79-1.79,2.45-.95,1.67-.18,2.57,1.25,1.79,1.43.42,1.97-.18.84-.89h1.19l1.91.36,1.13-.12,1.37-1.31,1.07-4.53v-2.68l-2.09-4.06-.78-2.86-.95-4.95-.95-3.4-1.73-2.39-2.21-1.49-2.39-.12h-1.85l.06-.95,2.45-1.61,4.3-2.98,3.64-1.55,2.74-1.79,2.57-1.37,2.27-.6,1.73.18,2.98,1.31,2.62.84,1.61.3,1.55.42.66.66.84,1.55v1.61l-1.31,2.62-1.79,2.27v3.34l.69,4.24,1.16,2.51,1.85,3.04,1.19,2.62.6,2.8-.3,2.74-3.64,4.36-1.91,2.33-2.15,1.91-3.28.06-3.4,1.53-3.04,2.34-1.91,3.88.06,3.16-.12,3.1,1.07,1.85,1.49,2.45,3.88,3.7,2.86,1.79,1.67,2.62-.89,2.27-.78,1.07-2.86.95-4.3.78-2.15,1.37-1.79,1.31-1.91.95h-2.15l-2.39,1.31-1.31,1.85.84,2.51,1.49,1.79,2.86.89,1.13.18.72.3.12.84-.6.72-.95.78-.66.95-.12.78.36,2.21.54.89-.66,1.13-1.01.66-1.55.6-1.97-.48-2.62-.48h-1.13l-2.51-1.31-1.37-1.67-.6-3.28.18-3.52.06-2.45-1.97-2.27-2.15-.78-.6-1.55-1.43-1.07-2.98-.12-2.03,1.25-1.31.66-2.39,3.58-2.03,4.12.84,2.21-.3,2.45.24,3.52.66,3.88-.48,2.57-2.57,3.22-4.06,1.37-.78,1.37,1.67,1.91,1.79,1.07,2.57.95,1.01,1.19,1.79.54h2.03l2.21-1.37,1.31-2.27,1.17-1.73.68.72v1.49l.36,1.25,2.27,2.33.89,1.13,1.31,1.91.89,2.09-.6,2.21-.18,2.51-.3,1.31-3.04.06-4.65-1.25-3.16.54-.06,2.21.54,2.68.12,1.97-1.37,2.57-7.16,1.97-4.77,2.15-4.95,2.39-1.97-.84-1.67-1.01-1.61,1.07-1.07,2.51-1.01,1.91-1.85.24-3.52-.54-4.12-1.67-3.1-2.62-3.16-1.49-1.73-1.61-1.85-.06-3.4.12-2.39-1.85-2.57,1.07-2.92,1.43-3.16.36-1.43,2.33.89,2.74.78,1.73-2.03,1.55s-3.22.36-3.82,2.68l-.6,2.33-.84,1.01h-2.86l-1.37,2.68-1.4,1.24-2.53,1.59-1.31.28-2.72,1.59.28,2.25-.09,2.53-1.22,1.13.19,2.72-1.03,3.09-1.5,1.78-.66,2.44.84,4.59,1.5,1.88,1.88,1.88.66,1.5-1.5,3.84-2.63,2.91-3.28,3.94-2.91,3-4.88.66-4.31,1.81h-1.64l-6.11-5.58-1.24-2.86-3.44-1.15h-4.68l-1.62-1.53-10.4.76-1.72-3.05-2.67-3.53-3.34-1.72-4.77-.19-.48-2.96-9.39-1.61-5.88-12.24-1.62-.19-3.91.29-4.39.1-1.81-.57-2.58-3.53-1.05-.29-3.44.19-4.77,1.15-1.53-.76-1.53-1.81-2.2-1.43-3.25-.67-3.15.48h-1.81l-1.15-.95-5.15-5.44-1.53-.86h-4.49l-1.53.67-.95.48-1.53,1.72-2.1,1.05-1.72.38-1.62-.38h-.86l-.76.95-1.62,1.62-1.05,1.15-.86,2.2-.45,1.51.07,1.26-1.24,1.43-2.58,1.05-2.39.76-2.58,1.43-2.2,1.53-2.1,1.15-1.81.67h-1.34l-1.53-.67h-2.29l-4.77,1.24-1.34,2.2-.86,3.53-1.91,1.24-2.77.29-2.1-.19-2.96-2.1-1.81-1.05-2.67-.54h-4.58l-2.48,1.02-1.53,1.43-1.72.38-1.34-1.72-1.62-1.11-4.2,4.45-2.67,3.05-9.74,5.15-7.25,3.44.1,2.67-.86,2.39-1.91.67-3.72-.1-1.62.95-1.43,1.91-1.72,3.53-.57,2.48-2.2,1.62-4.39.1-5.92-.1-2.48-.29-1.81-1.05-2.77-2.67-2.2.1-3.44.95-1.34,2.96-2.96.67-3.63.95-.67,2.96-2.1-.86-.38-4.01-3.25-2.77-4.3-2.67-1.81-1.1-4.49,1.49-1.15-1.49h-7.45l-1.34-.9-3.53-1.43-5.25,4.68-4.3,2.96-3.82,2.58-2.39,2.58-.1,3.05.76,4.87.57,5.63.95,2.39,2.2,2,2,1.15,2.86,3.53.86,3.91-.1,1.91-3.53,2.67-.29,2.96-1.15,1.43-3.82-.1-3.82-.38-2.39-.19-1.72-.76-7.25-3.34-7.3-4.49-.72-4.96,1.34-3.34,1.05-4.2-.57-2.86-1.47-2.54.9-4.24,1.62-4.96v-5.44l-1.43-2.1-3.63-.1-2.86-.76-3.82-1.91-2.77-1.72.95-1.05,8.4-.95,1.72-.76.38-2.1-2.86-1.53-2.96-1.05-2.2-.1-5.15.1-4.58.38-6.01.48-1.24-.57-2.86-4.49-2.86-6.01-2-6.3-.67-2.86.86-3.53.86-.95,2.58-.38,4.58-.38.76-.57-1.15-3.34-2.58-1.81-2.96.19-2.77.38-3.34,1.24-1.72,2h-1.34l-2.77.48-2.86.48h-6.59l-2.86-.48-3.15-2.2-3.53-3.53h-2.1l-2.96.76-3.05,1.05-3.34.67-.57,1.53-1.15,4.49-2.29.95-2.77.67-.62.95-.43-1.43.18-.12ZM1215.88,85.39l2.48,1.53,1.24.67,1.91-1.34,1.24-3.05,1.05-1.72,1.34-3.05v-1.81l.57-2,2.48-3.25v-.95h-1.72l-.86,1.15-2.48,1.24-2.1.38-1.24,2.1-.57,3.05-1.91,2.48-2.48,2.86,1.05,1.72h0ZM1212.92,95.32v-1.72l-.67-1.43-2.2-.95-1.43-1.53-.76-2.1v-3.63l-.57-3.05,1.34-2.96,1.48-2.29,2.05-1.62.76-2.39,1.91-3.15,2.48-2,4.2-1.91,1.34-1.81,2-1.83,2.48-.94h2.77l2.48.94,1.81-.94,4.49-.95h2.67l1.91,1.05,1.34.85h1.62l2.86-1.9,3.34-1.43,3.34-.38,2-.38h5.54l3.63-1.72,3.72-1.05h5.35l3.91,1.91,1.81.29h1.81l4.3,1.15,3.05,1.43,1.34,2.09,2.58.68,1.91-.68,1.53-3.14.67-4.3,1.62-3.15,2.39-2.96,2.1-5.63.67-5.73-.48-3.91-.38-3.25.86-2.29v-1.62l-2-2.77-2-2.67-1.34-3.15.29-3.53,1.34-2.96s2.48-1.81,2.48-2.29,1.91-1.91,1.91-1.91l2.39-2.29,2-1.15V.25h-1.15l-1.62.67-1.05,1.43-2.29,1.15-2,2.39-1.81,1.91-1.53,2.67-2,2.1-2.86,1.15-2.29,1.43-2.1.57-3.44-.57-2.29.1-2.58.48-3.05,2.39-3.72,4.2-2.67,4.1-3.63,6.3-1.72,5.06-3.25,4.3-4.2,4.15-4.2,3.1-6.01,2.39-3.15.95h-3.44l-3.91-.67-3.82-1.62-2.2.38-2.86.67-2.77,1.72-3.05,1.53-3.15.38-3.82-.48-1.81.95-2.1,2.1-2.67,4.49-2.48,3.34-3.15,4.49-2.77,2.96-1.62,3.25-1.72,2.29-1.43,2.96.57,2.2.86.38,2.1-.19,2.29.48.67.95.29,1.91.95,2,1.62,1.24,1.53,1.62,1.24,1.91v1.43l.48,1.43h1.34l1.43-1.43-.03-.02ZM1366.5,242.51l.67,1.24,1.53,3.05.86,2.77,2.58,2.77,1.62,2.29.72,4.1,1.29,1.05,1.91-.38,1.81-2.96,2.96-3.05v-2.77l-2.77-2.1-2.1-.57-1.05-1.53-1.81-1.15-1.34-.57-1.62-.67-1.91-1.24-3.34-.76v.48h-.01ZM1391.89,234.59l1.05,2.77v1.62l-1.05.95-2.58.76h-1.91s-2,.38-.95,2.2c1.05,1.81,2.1,1.34,2.1,1.34l2.48-1.53,1.91-1.34,1.43-.57,3.15.29,2.67-.38,2.2-1.26v-2.56l-2.77-.95-2.86-.1-1.62-.76-2.2-1.24s-1.72-.86-1.05.76h0Z" style={{ fill: mapFillFor("Fuenlabrada") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Fuenlabrada")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Fuenlabrada")} />
                <path id="Potsdam" d="M640.3,641.25l-5.21-.51-1.33-5.41-5.72-2.55-4.19-3.27-4.19-2.86-3.06-1.84-6.13-3.37-5.82-3.78-2.86-1.74s-1.23-.92-.1-4.39l1.12-3.47-.61-2.25-3.17-5.31-1.02-4.19,1.12-6.23s-1.02-3.68.2-5.82l1.23-2.14-1.84-1.94-2.66-.41-3.27,2.66-2.14,3.06-2.45,5.21-3.47,5.51-1.84,2.04-5,.1-2.51,2.86-4.34.92-3.78.82-4.7-1.12-6.84-1.23-5.11-.31-5-4.29,1.63-5.92.92-7.35-.92-5.82.82-3.98.92-3.27.1-4.7-2.96-3.68-5.92-4.8-3.88-1.94-4.39.31h-4.7l-6.23-1.43-3.88,1.02-2.35,2.45-3.27-1.53-2.04-1.37,1.33-6.5-.1-3.98-1.43-3.17-2.76-2.76-3.47-.92-6.33.2-4.7.71-2.76-1.12h-3.27l-3.47-1.53-1.23-2.14-1.74-1.02-4.12-1.47-6.43-.1-5.51.2-2.55-1.63-1.84-1.84-3.98.1-3.47.41-1.43-2.25-2.86-4.39-1.02-3.98-.82-3.07,2.04-4.9,2.04-.82,3.37-2.35.71-2.76.71-1.43,1.23-.92-3.04-.66-3.57-.45-2.59-1.27-6.07,1.14-3.38-3.08-4.19-.75-2.14-5.82s-1.53-2.86-.1-4.9,2.66-4.49,2.66-4.49l-1.94-5.11-1.74-4.6-1.02-4.49,2.04-1.53,1.12-2.76-1.12-3.98-2.04-2.04h-3.06l-.72,4.49-2.76,3.47-4.6,6.03-3.78,3.98-3.78,5.41-7.76,12.15-5.21,2.86-3.88,1.63-4.19,2.66-2.86,3.88-4.09,2.25-2.96-1.33h-2.76l-3.06,1.02-2.96-1.23-2.14.41-1.74,1.94-1.94,4.9-1.74,3.27-3.98,1.33-3.68.82-5.11,1.94v5.62l.51,4.7,2.01,4.08-1.28,3.66-1.24,2.68-.2,3.98-.41,3.68,1.74,5.41,4.19,2.51,4.7-.57,5.21.57,3.06,2.8,2.96,2.76.92,4.09-.2,3.27,2.41,1.46,2.05,6.09,3.92,4.9,4.9,3.17.92,3.47-.84,5.62,1.97,3.06,2.76.41,3.57-1.33,1.43-2.86,3.17-.61,2.21,1.68-.07,4.04,2.04,4.09,4.7,4.19,11.34,4.09,5.11-.41,3.87,1.55,2.25,4.58.51,4.09,1.33,2.66,1.94,1.02,2.45-2.14,5.41-1.33,6.23,3.98,9.09,1.74,7.46-4.19,4.39.71,1.63,1.74.2,2.25-3.78,4.8-5.21,6.23-5.11,6.54-2.25,4.6-2.45,4.8-5.11,6.03-2.96,5.59-2.35,4.31-4.49,6.33-2.35,4.9-1.43,3.98-12.34,14.13-.53,2.83,2.14.31,2.55.51h3.27l1.63,1.12h2.45l1.43,1.02,2.35,2.45h1.53l2.04-1.43,2.66-1.63,2.55.2,4.19,2.86,1.84.82h2.55l3.47-2.55,3.06-1.33,2.55-.92,1.84-.71,1.43-.1,1.63,2.76,1.94,2.86,2.45,3.17,2.55,2.35,1.53,3.88.61,4.39,1.63,1.94,1.74,3.88,1.53.51h3.68l2.35,3.27,3.06,1.23,1.23,1.84,1.12,3.57,2.4,3.17v2.66l1.99,1.23,3.68,1.02,3.27.71,3.78,3.06,3.27,1.84h4.09l3.68-1.63,2.14-2.45-1.12-2.55,1.12-1.84,3.37-.82,2.55-.51,3.78.31,1.94.1,3.37-.31,4.91-2.76,5.51-2.25,5.41-2.04,3.17.92,5.41-.71,4.09-1.94,11.54-1.84,3.88.71,3.37-.31,5,1.43,4.19.2,1.84,2.25-.1,2.45,1.43,1.12,1.84.51,2.76-.41,2.66-1.33,1.74-1.63,1.94-.71.51-2.55v-1.63l1.53-2.86.31-2.76.61-.82,1.94-.61.92-.82,1.43-1.33.41-2.45-.71-2.86-1.02-1.53.31-2.04-1.43-2.25-.2-2.66-1.43-3.06-2.14-2.96-.51-1.74-1.94-2.04.41-.82,2.45-1.53,1.53-1.12.51-3.57-.31-3.57.92-2.04,3.17-3.17.41-2.86-.31-3.37,1.23-4.39,1.02-1.53.2-2.25,4.09-4.19,1.84-.92,2.04-2.25,1.23-5.11,2.45-3.17,2.96-1.94,2.86-1.84,3.57-1.74,4.19-1.33-.92-2.66h.01Z" style={{ fill: mapFillFor("Potsdam") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Potsdam")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Potsdam")} />
                <path id="Romana" d="M748.04,694.25l2.76.51h2.35l2.14-1.02,5.51-2.55,2.04-.71,2.86,1.02,3.06,2.04,4.29,3.57,2.55,1.53,2.66,1.23,3.88,1.63h3.27l2.96.71,4.19-.82,2.35-2.86,2.76-2.55,2.55-.61,1.94,1.02,3.06,2.55,3.98,2.35,2.04.92,2.25-1.23,1.43.31,1.74.92h3.57l4.29-.82,2.25.82,2.55,1.43,1.84.71h3.06l.51-2.35-1.12-2.45-1.23-1.94-.71-2.66-.1-1.84.82-1.43,2.35-.71.82,1.63v2.86l1.12,2.35,1.63.61,2.86.1,3.88-.31h1.94l1.63,1.12,1.43,2.04,1.74,1.33,1.84.61h1.74l1.74.41,1.02,1.23h2.45l1.74-.51,3.17-.1,2.66-.1,3.27-1.33,2.76-1.74.92-1.84v-3.57l-.82-1.74v-1.43l.82-1.84,2.45-1.12,1.33-1.84.82-1.74v-3.27l-2.96-2.04-1.63-1.02-1.74-1.33-1.53-1.23-2.25-2.04-1.12-2.45-2.86-1.02-2.55-.82-1.94-.82h-2.76l-1.84-2.35-.41-4.09,1.12-2.45,1.02-2.35,2.25-1.12h2.55l2.35.71,2.14.71,1.33-1.43.1-2.45-1.12-4.19v-2.14l-.2-1.74-.41-1.12s-1.12-1.63.41-1.74,1.94,1.02,1.94,1.02l1.12.31,2.04-.31,2.96-.51,1.23,2.14,2.76-.61,2.14.31,2.66,1.23,2.35.71,1.84,1.74,1.84.2,1.12-.92,2.55-.51,1.94.51,3.78-.61h2.04l3.17-.82,2.96-1.53,2.86-.82h2.35l3.57-.1,1.02,1.74,1.12.41,1.53.82,3.06.1,2.96-1.02,2.35-1.02,2.96-.51,2.96.82,3.37,2.35,1.43,3.06.82,1.33,3.37.82,3.06.61,3.68.41,3.06.51.71.82.82,2.86.92,1.02,2.35,1.12,1.63,1.02,2.76.41,2.66.31,1.63.71,3.06,1.74,3.68,2.96,2.25,3.06,1.02,1.94v5.41l1.85,3.57,1.52,2.14.51,2.76v4.9l-2.03,4.19-1.54,3.88-.1,3.98-.31,3.88-.51,5.92.31,6.13-.41,4.19,1.02,6.54v2.96l-.41,3.47,1.12,2.14,1.33,2.04.82,2.45.71,3.06-1.23,4.7-1.53,6.33-.41,4.09.2,5v4.29l.93,4.7v7.56l-2.46,7.35-1.23,2.86-.51,4.6.71,6.13.41,6.23-.2,5.31.92,4.6,2.36,5.31,3.16,8.07,2.76,4.19,3.88,7.56,2.55,5.31,3.68,5.62,3.98,6.43,2.66,5.11,4.7,8.17v1.63h-1.53l-2.96-2.04-2.45-3.78-1.84-2.04h-1.53l-.82,2.66,1.23,5.21,1.74,4.49,1.12,3.88,3.17,4.7,2.45,2.96,1.94.61,1.33-1.02-1.02-4.6-1.63-2.35-.71-3.78.41-1.43,1.63.31,3.06,2.04,2.55,4.09,1.63,4.39,1.23,3.88v2.04l-5.31,7.66-3.37,3.98-1.12,3.68-5.92,3.78-1.12-1.74-1.63-5.21-2.35-1.94-2.14.41-2.66,1.53-.82,2.35.31,2.55.92,3.37.41,3.78-2.76,1.74-2.76-.92-3.27-.92-1.74,1.33v2.45l-2.14,2.45.51,4.19-1.84,1.74-4.29,4.39-3.06,2.45-1.84-2.35-1.74-.82-2.76,2.25-2.55-1.23-.82-2.35-.61-1.33-2.25,1.84-.71,1.43-.92.61h-1.23l-3.68,1.94-3.47,5.21-1.12,1.02-2.66-.51-2.86-1.43-3.17.31-3.78.41-3.47,2.25h-6.13l-3.62-1.43-2.91-.31-3.37-2.14h-8.07l-3.88-2.04-3.98-1.74-3.98-1.23-7.97-5-5.62-1.33-4.6-1.84-5.92.1-3.68-1.53-5.31.51-4.49-2.25-3.37.31-5.62-.92-6.74.92-2.76-.92-.71-2.04-3.57-5.62-2.04-3.98-1.63-.92-2.25-.51-.41-3.57-1.12-1.53,2.86-1.94,3.06-2.14,1.12-2.76v-1.53l-2.55-1.43s-3.57-.71-1.23-2.86,4.6-4.49,4.6-4.49l1.43-.71-.41-2.25-2.96-1.94-3.37-5.51-3.57-3.17-2.76-.61-4.29,1.74-2.55,3.88-2.55,3.37-2.14,5.11-.71.71-2.86-1.74-5.31-6.43-1.84-2.76,2.96-5.21-2.14-2.66-4.6,2.25-2.45,1.63-2.66-2.04-2.45-.51-1.63-2.25-1.33-1.94-.82-2.96,2.35-1.84,2.86-1.84.82-2.96-1.23-1.02-4.09.51-1.23-3.57-.1-3.17-1.94-3.98-3.68-4.49-3.47-4.6,5-1.63,2.86-2.04,3.88-10.11,1.74-3.88-1.33-3.27-3.98-5.11-2.35-1.94-2.25-2.86-3.37-2.45-1.94-3.47,1.12-4.29.2-2.96-1.63-7.66-8.17-2.96-5.21-6.64-6.23-6.23-2.25-8.37-3.06-6.94-4.9-3.88-1.53-4.7-5.11-3.57-3.47-5.82,2.55-6.43-.2-5.72-2.86-6.03-2.96-3.98-2.55-3.68.82-3.98.41-2.14-1.23-3.17v-1.12l1.53-1.12,1.94-.31h4.6l3.57-2.45,1.74-2.55,3.88-2.25,3.88-2.35h-.02Z" style={{ fill: mapFillFor("Romana") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Romana")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Romana")} />
                <path id="Asturias" d="M643.05,643.7l1.74,3.06,1.53,2.15v1.94l1.12,1.53,2.15.81,4.08-.51,4.29-.1,2.56-.71,2.65-2.76,2.35-.66,3.27,1.07,3.68,1.53,3.37,2.96,3.88,2.66,3.78,2.14,4.9,2.45,2.76.82,3.98-.82,3.06-2.65,3.68-2.86,6.23,1.22,8.58,4.19,3.78,1.3,3.16,1.76,2.35.51,1.43,1.43,2.04,2.25,1.94,2.86,1.74,3.78,2.86,3.47,2.96,4.8,2.45,4.6,2.25,3.47,4.39,2.86-3.88,2.35-3.88,2.25-1.74,2.55-3.57,2.45h-4.6l-1.94.31-1.53,1.12v1.12l1.23,3.17-1.23,6.13,2.55,3.67,2.96,3.99,2.86,6.02.21,5.72-2.55,6.43,3.47,5.83,5.1,3.57,1.54,4.7,4.9,3.88,3.06,6.94,2.25,8.38,6.23,6.23,5.21,6.64,8.17,2.96,1.63,7.66-.2,2.96-1.13,4.29,1.94,3.47,3.37,2.45,2.25,2.86,2.35,1.94,3.98,5.11,1.33,3.27-1.74,3.88-3.88,10.11-2.86,2.04-5,1.63-1.32,1h-2.05l-2.96-.79-3.78,1.63-4.19,1.94-3.06,1.54h-3.68l-1.33-2.35-2.35-1.54-1.94-1.53-1.94-.3-.71,2.35,1.74,2.24.4,1.13-1.53,1.73-2.65,1.23-.11,2.35,1.84,1.63,1.53,2.76-1.12,2.86-3.37,2.35-2.25,3.77-.51,1.74-3.78,1.43-3.88,1.63-5.72,2.15h-5.31l-7.96,2.45-5.82,1.02-5.72-3.27-3.78-3.67-2.35-3.07,1.33-4.69-.92-2.05-4.29-2.04-6.03-4.08-3.98-3.58-2.65.92-2.25,2.14-3.17,2.05-3.06,1.53-2.25,2.65-1.33,2.35.82,1.54,2.25,1.32.41,1.53-1.02,2.86-2.97,4.6-1.63,1.94-3.88,1.02h-2.96l-3.37-1.12h-3.78l-4.9,3.47-3.58,4.6v2.45l-3.16,1.22-2.35,1.13-2.96,1.83-4.19-1.22-1.64-1.84-2.55-2.76-2.04-3.88-2.86-2.04-4.19-3.17-3.06-2.14-2.76-1.84-3.98-3.37-.92-2.35,1.22-2.24,1.02-3.48,1.43-4.08-1.32-2.86-1.84-1.23-.1-3.27-.41-1.53-1.64-.2-2.24,3.16-1.53-.4-1.23-1.74.41-1.84-.41-2.04,1.53-1.43-.1-2.35-2.66-1.02-2.24-1.23-2.66-1.73-2.45-1.64-3.47-.1-4.39-1.43-3.88-.1-2.25,1.22-1.02,2.76v2.56l-.82.81-3.47.62-6.23-.11-1.64-.92-2.55.11-3.06,1.12-2.35,2.55-2.25-.41-2.04-1.73-5.11.71-4.08.82-5.41.1-4.29,1.53-2.76-.71-2.55-2.96-1.03-3.68-2.24-1.63-3.78-3.17-3.17-4.8v-4.6l-1.43-3.67-3.47-2.25-2.55.92-1.74-.92-1.84-1.84-3.27-.51-2.34.72-1.33-1.02-1.84-3.17.92-3.57,1.02-3.17-1.94-4.39-3.06-3.68-1.13-2.35-1.73-.2-2.45.41-1.64-1.02-.61-2.86-2.25-2.97.61-2.04,1.64-3.88,2.25-1.74.61-2.24v-3.17l2.14-3.16,1.94-4.34,2.45-1.18,1.43-1.02.82-2.25-.31-2.65-4.08-1.94-2.86-.82.41-5.82,1.43-2.25.71-2.24,1.89-5.11,1.99,1.22,3.68,1.03,3.27.71,3.78,3.06,3.27,1.84h4.08l3.68-1.63,2.14-2.45-1.12-2.56,1.12-1.83,5.93-1.33,3.77.31,1.94.1,3.37-.31,4.91-2.76,5.51-2.24,5.41-2.05,3.17.92,5.41-.71,4.09-1.94,11.54-1.84,3.88.71,3.37-.3,5,1.43,4.19.2,1.84,2.25-.1,2.45,1.43,1.12,1.84.51,2.75-.4,2.66-1.33,1.73-1.64,1.94-.71.52-2.55v-1.64l1.53-2.86.3-2.76.62-.81,1.94-.62,2.35-2.14.4-2.45-.71-2.86-1.02-1.53.3-2.04-1.43-2.25-.2-2.66-1.43-3.06-2.14-2.96-.51-1.74-1.94-2.04.4-.82,2.45-1.53,1.54-1.12.51-3.58-.31-3.57.92-2.05,3.17-3.16.4-2.86-.3-3.37,1.22-4.39,1.02-1.53.21-2.25,4.08-4.19,1.84-.92,2.05-2.24,1.22-5.11,2.45-3.17,2.96-1.94,2.86-1.84,3.58-1.73,4.18-1.33,1.84-.2" style={{ fill: mapFillFor("Asturias") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Asturias")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Asturias")} />
                <path id="Navarro" d="M417.56,700.07l-3.99,3.88-4.59,4.29-6.13,6.33-5.72,7.15-5.11,5.31-3.67,4.7-3.37,6.13-.72,6.13-1.22,3.06v3.17l1.22,2.45-.3,5.31-2.15,5.92-4.19,3.06-7.15,5.42-7.14,4.8-6.34,2.65-3.98,3.48-6.23,1.73-5.31,4.19-6.33,2.04-4.7,2.55-4.29,3.27-6.84,3.17-6.84,1.63-5.52,3.17-8.99,1.33-6.43,3.37-7.86,2.04-4.29,1.12-1.13,1.53-1.43,2.76v5.31l1.02,1.84,1.13,2.55v3.68l-.72,3.98-1.43,3.78-3.98,2.04-1.63,1.74-.92,2.96.71,4.29-.71,1.84-1.84,2.76-3.47,1.43-4.19,1.84-2.86,1.02-1.33,1.63.51,2.25-1.22,3.16-2.25,1.23-1.94,2.14-3.17.41h-6.94l-4.9,1.53v2.66l1.53,2.04.1,1.74-.92,1.33-2.45-1.13-4.08-3.57-2.97-.41-2.45,1.23-3.27,3.47.41,4.08,1.23,2.05-1.02,2.65-2.35,4.09-2.15,5.61v2.76l-.81,2.35-2.35,1.53-3.17,2.66-1.73,1.43-2.86,1.32-.62,3.48,1.33,3.37.92,5.1-.1,3.47-.21,3.27,2.66,2.56,2.76,2.45,1.94,3.67.51,3.58,4.08.82,5.82.51,3.27,1.63,1.23,1.84.2,3.98-.41,2.04-.1,1.33.82,1.33,3.47,1.63,3.17.41h4.9l3.88-1.43,3.98-.41,3.58-.2,2.45.71,2.65,1.33,1.23,1.33.61,3.17.92,3.16.92,2.55,2.45,1.84,2.25,2.45,2.45,4.6,2.14,2.65,2.66,3.07,1.43,3.06.1,2.05-.31,3.67-.1,4.9,1.33,2.76,1.63,2.66,3.58,3.37,2.55,4.49,3.98,2.45,3.27,3.88,2.35,5.21.1,4.7,1.94,2.86,3.37,1.43,5.01-.82,3.98.1,1.23,1.13,1.94,1.12h2.04l2.15-2.14,2.85-2.05,3.27-1.12,3.78,1.12,2.25.92,4.7.72,3.06.2,4.19-1.53,1.73-1.84,6.13-.41,5.41-.92,4.5.82,7.04,2.14h4.6l4.39-.81,4.19-.92,4.59-.72,2.66-2.84,2.04-4.1,3.68-2.15,4.9-.71,9.6-.51,5.01-.1,3.16-.62,2.55-2.45.52-5.61-.92-4.19-.72-3.98,1.64-3.89,3.26-2.65,3.17-2.66,4.39-.2h5.21l2.86-1.74,3.88-4.08,3.88-1.02,3.88.2,3.98.51,3.37-4.9,1.94-2.86-.91-5,.91-4.19.62-6.95-2.04-5.82-.82-5-.72-5.72v-3.47l.51-2.56-.3-2.14-2.76-4.09-4.39-4.49-1.43-3.06-.72-4.09,1.13-5,.61-3.17-.1-5.21-1.23-4.9v-2.65l1.02-3.89,1.94-3.16.11-4.7-2.45-5-2.76-3.99-3.07-1.73-3.16-3.58-1.13-4.18,1.84-1.33,2.86-.92,2.96.61,3.78.1,3.27-1.43,2.35-3.06.61-3.17-1.73-3.47-.41-2.04,2.24-1.94,2.66-1.53,2.76-2.35,1.73-4.39v-3.27l-.71-4.7-2.55-4.08-2.86-4.8-2.86-6.13.81-2.35,1.54-2.25,1.12-4.49.31-5.82-.62-6.64,2.96-2.25,2.86-.81,7.87-.72,6.33-1.53,5.11-1.84,3.16.2,2.25-5.92,2.25-1.74.61-5.41,2.14-3.16,1.94-4.34,2.45-1.18,1.43-1.02.82-2.25-.31-2.65-4.08-1.94-2.86-.82.41-5.82,1.43-2.25.71-2.24,1.89-5.11v-2.66l-2.4-3.16-1.12-3.58-1.23-1.83-3.06-1.23-2.35-3.27h-3.68l-1.53-.51-1.73-3.88-1.64-1.94-.61-4.39-1.53-3.88-2.56-2.35-2.45-3.17-1.94-2.86-1.63-2.75-1.43.1-1.84.71-2.55.92-3.07,1.33-3.47,2.55h-2.55l-1.84-.81-4.19-2.86-2.55-.21-2.66,1.64-2.04,1.43h-1.53l-2.35-2.46-1.43-1.02h-2.45l-1.63-1.12h-3.27l-2.56-.51-2.14-.31-2.14.41" style={{ fill: mapFillFor("Navarro") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Navarro")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Navarro")} />
                <path id="Cordoba" d="M276.82,817.21v5.31l1.02,1.84,1.12,2.55v3.68l-.71,3.98-1.43,3.78-3.98,2.04-1.63,1.74-.92,2.96.71,4.29-.71,1.84-1.84,2.76-3.47,1.43-4.19,1.84-2.86,1.02-1.33,1.63.51,2.25-1.23,3.17-2.25,1.23-1.94,2.14-3.17.41h-6.94l-4.9,1.53v2.66l1.53,2.04.1,1.74-.92,1.33-2.45-1.12-4.09-3.57-2.96-.41-2.45,1.23-3.27,3.47.41,4.09,1.23,2.04-1.02,2.66-2.35,4.09-2.14,5.62v2.76l-.82,2.35-2.35,1.53-3.17,2.66-1.74,1.43-2.86,1.33-.61,3.47,1.33,3.37.92,5.11-.31,6.74,2.66,2.55,2.76,2.45,1.94,3.68.51,3.57,4.09.82,5.82.51,3.27,1.63,1.23,1.84.2,3.98-.41,2.04-.1,1.33.82,1.33,3.47,1.63,3.17.41h4.9l3.88-1.43,3.98-.41,3.57-.2,2.45.71,2.66,1.33,1.23,1.33.61,3.17.92,3.17.92,2.55,2.45,1.84,2.25,2.45,2.45,4.6,2.14,2.66,2.66,3.06,1.43,3.06-.2,5.72-.1,4.9,1.33,2.76,1.63,2.66,3.57,3.37,2.55,4.49,3.98,2.45,3.27,3.88,2.35,5.21.1,4.7-1.12,3.06-3.47,3.78-3.68,1.94-2.35,2.14-3.68,1.94-3.06.61-2.55.51-1.84,2.04-2.35,2.14-2.04,1.43-.41,2.76.82,2.66.92,3.17-.71,1.84-3.17.61-2.35,1.94v3.68l2.14,4.39,2.25,2.45,3.27,3.47,1.12,2.86-.92,3.47-1.12,3.27-1.63,1.12-2.35.71-2.45.61-1.43,1.33-.31,2.25.31,3.47-1.02,2.25-3.17,3.17-3.47,2.04-3.17,2.86-3.17,3.68-3.06,3.27-2.76,3.37-2.76,2.76-2.25,3.78-1.84,4.6-1.43,2.96-2.04,2.04-2.04.61-4.09,4.19-4.9,3.57-4.6,4.09-3.88,2.66-1.23,4.09-.82,6.33-1.63,4.6-1.63,1.53-4.7,1.94-4.6,1.02-3.68,2.14-3.47,1.74-1.94,2.04-.71,2.96-1.94,2.66-3.78,2.14-2.55,1.02h-9.19l-2.55-2.66-2.35-1.33-5.82-1.33-3.06-.82-1.53-1.84.2-3.06.82-3.57-.2-3.68-1.53-2.25-2.86-1.02h-4.7l-2.86-1.84-1.84-3.27-.61-2.14-4.09-1.53h-3.37l-2.96-1.43-2.25-8.99-2.55-6.33-4.09-5.41-3.98-4.29-4.29-4.29-2.76-1.53-.71-3.68-2.96-3.06-4.6-3.47-5-4.8-4.29-2.35-1.94-1.33.1-.92,2.14-3.98.92-2.35,1.12-1.84,2.55-.92,2.35,1.02,3.17,2.96,2.66,2.35s2.14-.92,1.74-2.86-2.14-2.86-2.14-2.86l-2.76-3.68s-1.43-1.12-1.74-3.17,2.86-2.76,2.86-2.76l3.57-3.37.51-4.9-.71-3.78.31-3.06-2.66-8.89-.82-3.17-1.33-2.96-1.23-2.04-2.45-1.12-3.37-1.02-2.66-.61h-3.27l-3.27-.61-3.98-1.63-1.94-1.63.2-1.63,2.04-1.23,2.96,1.02,2.66,1.02,2.45,1.63,3.37.82,1.63-1.02,3.06-1.84,3.17-3.98,3.98-2.66.82-2.45-1.02-2.14v-2.35l-2.14-.71-3.88.31-3.88,1.33-2.66-.41-4.7-2.66-2.55-2.76-3.27-.71-3.57-.51-1.74-1.23-.92-2.55-1.74-1.02-3.47-1.94-3.47-1.12-2.45-2.14-1.84-.41-4.7-1.43-3.78-3.06-5.11-5.51-1.53-3.68-1.53-6.23-.41-5.11-1.84-3.37-2.86-2.66-3.98-5.51-2.25-3.98-3.06-2.55-3.06-2.86-1.74-2.66-.1-3.06.82-4.09,2.66-3.88,3.37-2.55,2.04-3.78,3.37-4.39,1.63-3.98-1.33-2.66-3.06-3.88-3.06-2.45-4.09-2.04-2.86-2.76v-1.12l2.55-.92,1.53-3.88-.41-1.94-.51-2.55.41-1.33,2.66-1.02,4.29.1,4.19.71,5.31,1.33,4.7,2.25,4.39,1.23,1.63-1.53-.61-2.25-3.68-2.25-4.9-3.17-5.41-1.74-6.84-.82-4.39.2-4.19,2.25-1.84.71-5.11,3.27-3.06,1.53-2.86-.61-1.94-1.12-.71-1.74-2.66-1.63-2.76.71-2.55-1.74-1.33-2.86.82-2.25-.51-2.55-1.23-3.27-2.45-2.45,3.68-2.14,3.27-1.53,3.57.82,1.23-2.35-1.63-2.45-1.53-1.43.51-1.33,2.25-1.43h2.45l-1.33-2.04-1.63-2.86-4.39-1.84-4.19-1.23-2.66-1.02-.82-.61.51-1.12,5.51-.51,9.6,1.63h13.58l3.98-1.53,1.94-1.43h7.15l17.67-.61,3.17-1.33h4.9l2.14-1.63,6.94-.41,3.17-1.33h5.51l9.4-.51,2.76-1.53,5.31.61,3.47-1.63,5.51-.51,2.96-1.33h9.19l3.98-1.74,7.46-.51,1.63-1.12,6.03-.61,3.06-1.53h11.74l1.74-.92,4.09-.41,4.8-1.12,2.04-1.53,1.84-.92,1.74-1.94h2.76l6.23-1.43,8.37-1.33,7.66-.71,9.19-2.14,11.34-2.86,8.78-.51,6.33-1.02,5.51-3.37,6.94-2.66,4.29-1.94,5.31-.92,3.98-1.74,3.68-2.14,10.01-.92,1.63,2.14.04-.07ZM22.01,935.37l-.61-2.04,2.14-.82.41-1.53-2.55-1.84-2.45,1.02-1.94,2.09v1.79l.71,1.33,1.53.71,1.74.71,1.02-1.43h0ZM7.41,968.87h1.94l2.14,1.02,2.04,1.33,2.25,1.12h2.14v-2.25l-2.45-2.35-3.06-2.35h-3.68l-2.14,1.53.82,1.94h0ZM96.16,1062.93l-1.02-.92-3.06-.82-1.94-.71-2.96-3.17-3.27-3.37h-.61v2.55l.82,6.43,1.94,2.76,4.9,3.57,2.86,5.92,1.63,5.31,1.43-2.04,1.43-5.21-1.33-2.76-1.53-3.78.71-3.78v.02Z" style={{ fill: mapFillFor("Cordoba") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Cordoba")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Cordoba")} />
                <path id="Campofrio" d="M133.13,1145.96v3.68l.92,2.86.61,2.86-.76,3.88-.77,3.67-.41,2.97.97,2.34.97,1.54v2.24l-1.94,1.64-1.12-1.53-1.23-3.38-.41-4.9-.4-5.31-1.84-6.43-1.33-6.13-2.04-3.06-3.07-5.82-2.96-5.01-3.98-4.7-2.15-2.96-3.57-3.37-1.53-2.76v-3.16l-.41-2.66-1.23-1.22-1.12.81-1.84,3.78-2.25,3.78-.71,2.45v3.58l-.82,3.57-.71,9.7-1.02,5.62-1.43,4.19v3.98l-1.33,4.49-1.53,6.64-1.74,8.68-1.43,5.01-.82,4.7-.61,7.45-.92,5.72-1.43,5.92-.71,5.11-1.13,5.21-1.43,3.47-1.53,5.01.51,2.14h1.43l2.96-5.31,3.17-6.13,2.55-2.04h2.15l2.25,2.65,1.73,2.25,1.94,1.64,1.53,1.22v2.15l1.23,2.34v2.35l-2.76,1.23-5,.41-3.78-1.13-2.15-.51-2.04,1.64-.82,2.65-2.04,3.58-3.47,2.96v2.35l.71,4.7-.71,2.45v4.49l-1.94,4.6v6.33l-.72,3.57v3.27l-1.22,2.04-2.35,3.68v6.64l-1.74,6.84-1.32,4.19-2.66,5.82-2.45,8.37-1.23,5.01-.71,4.49-.72,5.52-.91,4.9-2.46,5.1-1.12,3.58-1.33,5.72-1.84,6.84-1.12,1.74-3.47,4.39-4.49,3.98-1.43,2.55-.92,2.46-2.76,3.37-4.49,3.26-5.52,1.94-4.7,2.25-1.63,1.12-.41,2.25,1.12,1.53,4.29,1.23,3.78,1.74,5.72,2.65.92,1.53,1.84.82,2.96-.51,2.45.51,3.98,3.06,3.17,2.05.92,2.55-.82,2.96-1.84,5.11-1.63,4.39-.92,3.27-1.53,2.45,1.33,2.45,2.45,1.12,2.65.51,4.6-1.22,1.63.2,3.27,1.02,2.86-.81,2.55.81,2.66,2.05,1.84,1.12,3.16.82h3.68l1.74,1.12,1.73,3.06,1.64,3.48,2.86,1.53h15.31l3.48,2.04.71,3.78,1.23,4.19,1.63,3.16,3.98,2.15,1.84,1.43,2.66,4.39,3.27.81,6.53-.61,4.29.61,5.23-2.96,4.68-.3,3.57,2.24,3.37,3.37,1.94,1.54,1.64,1.22h3.57l2.66,1.23,2.35,3.78,2.55,3.06,3.98,2.35,4.29.51,1.64-.61-1.88-4.51-1.49-1.62-1.13-2.96v-3.9s.82-3.05.82-3.05l2.25-3.57,2.55-2.86,3.68-2.96,2.85-2.97,3.27-4.8,2.96-3.88,1.33-4.39.21-6.02.41-2.25,1.73-1.74,1.94-1.73,2.45-2.45,1.84-2.35,1.64-2.96,1.12-2.76v-3.88l-2.35-5.01-4.49-4.39.3-2.96,2.45-2.55,2.66-1.84,4.39.82,3.06,2.04,4.4,3.37,2.96,1.22,3.06.41,5.62.51,5.82-1.22,4.8-2.96,4.7-3.48,2.52-.92,1.9,1.85.07,4.28,1.02,5.21.49,4.47,2.38,5.22,5.1,4.91,3.67,2.66,3.27,1.63,3.58,3.58,1.94,4.08,2.13,3.47,5.32,4.5,4.6,2.65,5.62,2.97,4.69,2.65,4.5.51,3.88-.41,4.39-.71,4.08-1.84,3.78-3.27,2.97-1.22,3.06-.31,3.78.41h4.08l6.03-1.23,3.31-1.6,5.07.13-.44-2.24-3.04-1.6-4.49-1.63-2.96-2.66-1.95-3.67v-3.58l.92-3.98,2.56-3.57,3.37-2.35,3.27-2.56,1.32-3.06,1.13-3.98,1.94-.62,2.86.62h4.69l2.97.4,5.31-.3,2.24-.92h4.7l3.78,1.94,3.17-1.43,6.53-1.02,7.76.51,5.62.51,10.11.1,6.13-.2,2.76-.82,2.75-4.49v-7.05l-3.57-7.15-.41-2.96,2.76-3.57,3.06-1.84,3.58.51,3.37,2.24,3.98.62,3.78-.31,3.57-1.94,4.6-1.84,5-1.33,3.27-.71,1.12-2.04v-8.99l1.54-4.19,2.14-.51,4.09.61,3.16.52,3.17-1.13,2.14-3.98,4.8-2.96,4.39-1.64,2.25-3.78,2.66-5.31,2.14-3.57v-3.58l-1.53-3.06-4.39-.82-2.96-.1-3.48-1.43v-2.86l2.66-3.16,1.22-2.66.52-2.65-1.13-1.03-2.65.62-2.45.61-1.84-1.74-1.23-4.39-3.16-2.75-3.99-2.76-2.45-1.23-1.63-2.76-.41-10.92,2.86-2.35,2.25-2.25.81-2.14-1.53-2.76-4.49-3.78-1.33-6.64v-5l-2.55-4.6-4.91-6.64-2.34-3.77-1.43-7.26-2.76-8.27-1.43-3.67-3.78-1.95-1.74-1.63-.81-4.39-2.35-1.12-2.76.3-4.19,3.07-3.57,3.37-2.86,4.9-2.86,4.39-1.43,3.98-2.96,5.82-2.56,5.11-1.53,3.06-1.53,1.03-4.49-.41-3.37-1.43-3.78-2.66-6.13,1.53-2.96,1.33-3.27-1.33-1.84-3.47-.81-4.59.4-5.93.41-4.9-2.55-5.72-1.33-2.86.31-3.47-3.27-5.52,1.43-3.16,1.33-3.17,1.12-4.59-.41-3.17,3.78-1.74,2.96-2.86,4.09-5.41,1.22-2.96-.92-2.14-1.53-2.66,1.23-1.43,2.96-1.02,3.78-3.17,3.78-3.37,2.86-3.06,1.73-3.06,1.23-3.68,1.33-1.43,2.24.71,2.56.72,2.14-1.02.82-2.66,1.73-3.06,2.05-1.84.51-2.96-.82-5.41.71-4.5-.61-5.51-.61-5.21-.61-6.03-1.23-4.49-3.88-3.57-1.74-1.64-2.14-2.76-1.43-1.32-.1-2.05,1.02-2.96,2.45-2.76,3.47-2.14,2.86-2.86,4.09-3.37,1.73-2.86,1.02-4.29,1.13-2.55-1.13-3.58-2.75-3.26-.62-4.29,1.43-1.84.51-3.37-1.32-4.19-3.07-3.98-3.16-4.5-2.25-1.32-2.55-4.09-1.43-2.14h-2.76l-2.76-1.43-1.63-1.33-.41-4.19-1.33-3.68-2.96-2.45-1.23-1.43-4.59.72-4.19.92-4.39.81h-4.6l-7.04-2.14-4.5-.82-5.41.92-6.13.41-1.73,1.84-4.19,1.53-3.06-.2-4.7-.72-2.25-.92-3.78-1.12-3.27,1.12-2.85,2.05-2.15,2.14h-2.04l-1.94-1.12-1.23-1.13-3.98-.1-5.01.82-3.37-1.43-1.94-2.86-1.12,3.06-3.47,3.78-3.68,1.94-2.35,2.15-3.67,1.94-3.07.61-2.55.51-1.84,2.04-2.35,2.15-2.04,1.43-.41,2.75.82,2.66.92,3.17-.72,1.83-3.16.62-2.35,1.94v3.67l2.14,4.4,2.25,2.45,3.27,3.47,1.12,2.86-.92,3.47-1.12,3.27-1.64,1.12-2.35.72-2.45.61-1.43,1.33-.3,2.24.3,3.48-1.02,2.24-3.16,3.17-3.48,2.04-3.16,2.86-3.17,3.68-3.06,3.27-2.76,3.37-2.76,2.75-2.24,3.78-1.84,4.6-1.43,2.96-2.04,2.04-2.05.62-4.08,4.18-4.9,3.58-4.6,4.08-3.88,2.66-1.23,4.08-.81,6.33-1.64,4.6-1.63,1.53-4.7,1.94-4.59,1.02-3.68,2.15-3.47,1.73-1.94,2.05-.72,2.96-1.94,2.65-3.78,2.15-2.55,1.02h-9.19l-2.56-2.65-2.34-1.33-5.83-1.33-3.06-.82-1.53-1.84.2-3.06.82-3.57-.2-3.68-1.54-2.25-2.86-1.02h-4.69l-2.86-1.84-1.84-3.26-.61-2.15-4.09-1.53h-3.37l-2.96-1.43,1.02,2.96" style={{ fill: mapFillFor("Campofrio") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Campofrio")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Campofrio")} />
                <path id="Naranjal" d="M694.93,1203.56l-6.13,2.22-6.02,2.17-5.41,2.66-8.07,3.16-4.8,3.17-3.88,2.86-3.06,4.19-3.38,4.59-3.98,4.7-4.49,3.68-3.98,2.35-4.5,1.83-3.88,1.64-3.37,2.35-3.98,3.16-5.62,6.03-3.98,4.49-2.15,4.29-3.06,6.13-2.76,5.41-3.37,5.41-4.49,7.56-2.45,5.82-3.58,5.72-3.67,4.7-7.05,6.64-7.66,4.29-8.78,4.9-4.91,2.45-9.19,4.39-5.41,2.56-7.56,4.18-4.7,2.96-3.57,2.86-3.98,2.97-1.94,4.39-.82,4.69-.61,2.86-.92,4.09-2.04,3.27-2.86,2.86h-2.25l-2.66-1.84-2.04-4.29.21-5.41-.82-4.5-2.04-1.43-3.07-.92-4.39-2.75-2.35-3.17-1.63-3.57-5.52-6.44-4.08-1.02-4.5-2.04-3.67-5.62-3.17-3.68-1.53-3.06-4.39-.82-2.96-.1-3.48-1.43v-2.86l2.66-3.16,1.22-2.66.52-2.65-1.13-1.03-2.65.62-2.45.61-1.84-1.74-1.23-4.39-3.16-2.75-3.99-2.76-2.45-1.23-1.63-2.76-.41-10.92,2.86-2.35,2.25-2.25.81-2.14-1.53-2.76-4.49-3.78-1.33-6.64v-5l-2.55-4.6-4.91-6.64-2.34-3.77-1.43-7.26-2.76-8.27-1.43-3.67-3.78-1.95-1.74-1.63-.81-4.39-2.35-1.12-2.76.3-4.19,3.07-3.57,3.37-2.86,4.9-2.86,4.39-1.43,3.98-2.96,5.82-2.56,5.11-1.53,3.06-1.53,1.03-4.49-.41-3.37-1.43-3.78-2.66-6.13,1.53-2.96,1.33-3.27-1.33-1.84-3.47-.81-4.59.4-5.93.41-4.9-3.88-8.58.31-3.47-3.27-5.52,1.43-3.16,1.33-3.17,1.12-4.59-.41-3.17,3.78-1.74,2.96-2.86,4.09-5.41,1.22-2.96-.92-2.14-1.53-2.66,1.23-1.43,2.96-1.02,3.78-3.17,3.78-3.37,2.86-3.06,1.73-3.06,1.23-3.68,1.33-1.43,2.24.71,2.56.72,2.14-1.02.82-2.66,1.73-3.06,2.05-1.84.51-2.96-.82-5.41.71-4.5-.61-5.51-.61-5.21-.61-6.03-1.23-4.49-3.88-3.57-1.74-1.64-2.14-2.76-1.43-1.32-.1-2.05,1.02-2.96,2.45-2.76,3.47-2.14,2.86-2.86,4.09-3.37,1.73-2.86,1.02-4.29,1.13-2.55-1.13-3.58-2.75-3.26-.62-4.29,1.43-1.84.51-3.37-1.32-4.19-3.07-3.98-3.16-4.5-2.25-1.32-2.55-4.09-1.43-2.14h-2.76l-2.76-1.43-1.63-1.33-.41-4.19-1.33-3.68-2.96-2.45-1.23-1.43,2.66-2.84,2.04-4.1,3.68-2.15,4.9-.71,9.6-.51,5.01-.1,3.16-.62,2.55-2.45.52-5.61-.92-4.19-.72-3.98,1.64-3.89,3.26-2.65,3.17-2.66,4.39-.2h5.21l2.86-1.74,3.88-4.08,3.88-1.02,3.88.2,3.98.51,1.13,2.04,4.08,2.86,2.86,2.15,2.35,4.49,3.98,1.74,3.37.61,3.17-.51h3.06l1.74-1.53,1.74,1.84,2.65.1,1.23,2.76,1.02,2.14,1.84-.61,2.65-1.12,2.66-1.64,1.53-1.53-.31-1.63-.41-1.43,1.23-1.74,2.66-1.02,3.67.61,3.07,1.53,3.16,5.52,2.04,4.08,1.43,6.13,1.84,5.41,3.58,3.48,6.74,3.47,4.8,1.75,1.84,1.52v6.12l.91,3.78.62,3.58-1.84,3.16-3.27,1.64-4.29,2.96-1.94,3.06-.41,2.35,2.25,4.6,2.25,2.96,5.41.61,2.96.61,2.86-.91,3.98.1,4.91.2,3.77.92,3.17,2.35,4.29-.92,3.17.1,1.73-2.45.31-1.22-.21-1.94.62-3.89,1.12-2.24,2.14-1.23,2.05.51,4.08-1.02,4.7-.61,2.04,2.35,1.74-.31.51-1.12,2.14-.92,1.94.31,1.03-.72,2.24-1.02,1.74.51,1.02,1.43-.41,1.53-1.53,1.64-.92,3.67.41,3.07.82,2.24h3.67l2.15-1.73,2.14-1.94,1.43-2.25,1.43-3.88,3.27-2.55,1.63-2.66-.3-3.37.92-1.53.61-3.07,1.33-3.16,1.32-2.04,1.43-3.58.72-1.73-.51-3.17.51-1.43,3.06-1.02,1.64.61,1.43-.61h1.94l1.22,1.75,2.05-.53,1.12-.71h1.53l1.84-.51,2.65,2.24,1.43,1.74,1.84,1.64,2.35.81,1.43,2.45,2.96,1.84,2.86,3.78v5.31l1.33,2.04-.1,2.97-1.23,1.42v2.46l.21,2.96,1.84,1.43.61,2.04,1.22,1.12.21,1.74-.82,3.98-1.02,5.82-1.53,1.94-2.15,3.48-.3,2.45.51.81-1.23,3.99-.51,2.76,1.12,1.53,1.74,3.16,1.94-.1,2.04,2.25,1.13,5.61.71,7.56,3.58,3.68,1.02,2.45-.31,4.39-1.63,1.12-2.45,3.99.61,2.35-1.74,5.31,2.28,1.9,2.42-.88,2.15-1.23,2.24,2.15,1.13,1.73,3.16,3.68,3.17,4.09.1,3.16,1.33,6.13.92,2.65,2.35,4.5,2.65,1.63,2.66,1.23,3.67.41,1.53.71,2.15,2.15.61,2.24-1.33,2.05-1.53,3.47-.2,2.04.61,3.06,2.25,5.83,2.14,3.26,3.17,1.74,1.22,1.12,3.99,1.53,1.22.52,2.86,2.14.51,2.25-.61,1.53-.92,2.25-.1,2.65,1.22,3.88,1.43,3.78h0" style={{ fill: mapFillFor("Naranjal") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Naranjal")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Naranjal")} />
                <path id="Monteverde" d="M560.84,1046.49l2.14-1.23,2.04.51,4.09-1.02,4.7-.61,2.04,2.35,1.74-.31.51-1.12,2.14-.92,1.94.31,1.02-.71,2.25-1.02,1.74.51,1.02,1.43-.41,1.53-1.53,1.63-.92,3.68.41,3.06.64,1.76,1.71.48h2.14l2.14-1.74,2.14-1.94,1.43-2.25,1.43-3.88,3.27-2.55,1.63-2.66-.31-3.37.92-1.53.61-3.06,1.33-3.17,1.33-2.04,1.43-3.57.71-1.74-.51-3.17.51-1.43,3.06-1.02,1.63.61,1.43-.61h1.94l1.23,1.76,2.04-.53,1.12-.71h1.53l1.84-.51,2.66,2.25,1.43,1.74,1.84,1.63,2.35.82,1.43,2.45,2.96,1.84,2.86,3.78v2.96l2.76.71,2.04,1.63,2.25-.82,3.47,1.53,1.74,3.47,1.33,3.98h7.05l1.84-1.12,1.12-3.78,1.43-1.23,3.06,1.23,1.74,2.55,1.94,1.43,1.23,1.53,2.55.41,2.86.41h5.72l1.84,1.63.61,1.43v1.94l1.02,2.25,1.84,1.12h3.27l3.98-1.43,3.37-.61,3.47.41,2.14.92,1.63.71,4.7-1.84,2.86-2.14,2.25-4.39.71-4.9-.92-2.86.92-2.14,1.94-2.04,2.25-1.12,2.66,1.12,2.45-.61,3.37-2.25,5.62-2.04,3.06-.92,2.96,1.12,3.27-.41,3.88-.71,5.41-.51,2.14.51v5.51l-.61,1.84-3.06,4.49-1.43,3.06-.1,2.35,1.53,2.14,1.74,2.45,1.33,2.04.61,4.29,2.04,1.84,1.53.92.82,2.96,1.02,4.8,1.33,2.55,1.84,1.02,1.43.71,1.23,1.53,1.84.51,4.09.71,1.43.82,1.12,1.74,1.12,3.17v3.27l2.35,3.37.51,2.04.71,2.66,2.14,2.76,1.74,2.86,2.96,1.53h3.57l5-.61,2.55-1.84,2.86-.1,4.29.92,3.06-1.23,3.57-1.33,3.68-.51,3.06-1.94,3.57-1.12,5.41,1.23,5,.71,2.96-.61,4.8-1.74,2.86-.71,3.47-.92,3.57-2.45,4.29-1.84,3.78-1.43,3.68-.41,2.96.41,3.06-.31,3.37-.31,2.14,1.43,5.21,1.74,1.84-.1,1.84-2.66,2.45-1.74,2.14-.1,3.27.82,1.53,1.33,1.43,3.06,1.43,1.33,2.55.2,2.35.92,2.04,1.74,2.86,1.33,2.25,1.73h1.84l.31-7.55,1.84-5.31.82-1.84,2.35-2.76,2.25-2.55,1.84-2.25,2.25-1.84,2.25.41,3.17-1.12-1.74-6.13-.61-2.96.41-2.96.92-1.53,1.84-.1,1.33.61,1.43-.51,1.74-2.04,3.47-.82,2.86.31,1.23,1.53v2.86l1.63,1.63,1.12,2.76,1.74,2.66.61,2.45v3.27l.82,2.14,2.35.41,4.6-1.12,3.98-.71,1.43-2.25,3.06-1.12,4.19-2.96,2.86-.71,1.43-1.74v-2.35l-.82-4.19-.92-3.78-1.94-5-.82-1.74.61-4.19,1.84-.71,2.04.1,2.25-1.43-.51-2.55.51-1.74.41-1.63-2.55-1.43-1.53-1.33-.41-2.04h-2.04l-2.86,1.33-3.17-1.74h-2.86l-1.74-1.53-1.74-1.02-1.94.41-2.45-.41-3.06-1.23-1.53-3.06-2.35-2.35-2.25-1.63h-2.96l-2.25-.92-2.35.41-2.35-.92-2.14.71-2.76-1.43-1.33.51-2.55-.51-2.35-1.43-2.66,2.35-1.43-1.53-2.04-1.43-3.88.71h-2.14v-1.74l.51-2.66-1.63-1.12-2.86-.92h-2.04l-1.84-1.02-2.96,1.02-2.04,1.12-2.35,3.06-1.58-1.74-.57-4.6-1.94-1.23-1.43,2.25-1.53.92-4.7-3.17-2.66-3.06.2-2.55,2.96-2.45,1.43-2.35,1.94-1.33,1.74-2.45v-1.84l-1.63-2.66-2.04-1.63-1.74-2.25.41-2.86,2.45-3.06,1.84-1.63-1.12-3.57-2.55-2.25-2.04-1.63h-3.47l-1.33-.61-1.63-2.45,3.88-2.55,1.12-2.35-.1-2.35-.92-3.98.82-2.45,1.02-1.53.2-2.04-.82-2.76-.41-3.88v-3.17l-1.33-3.68-5.92.1-3.68-1.53-5.31.51-4.49-2.25-3.37.31-5.62-.92-6.74.92-2.76-.92-.71-2.04-3.57-5.62-2.04-3.98-1.63-.92-2.25-.51-.41-3.57-1.12-1.53,2.86-1.94,3.06-2.14,1.12-2.76v-1.53l-2.55-1.43s-3.84-.37-1.23-2.86l2.62-2.49,3.41-2.72-.41-2.25-2.96-1.94-3.37-5.51-3.57-3.17-2.76-.61-4.29,1.74-2.55,3.88-2.55,3.37-2.14,5.11-.71.71-2.86-1.74-5.31-6.43-1.84-2.76,2.96-5.21-2.14-2.66-4.6,2.25-2.45,1.63-2.66-2.04-2.45-.51-1.63-2.25-1.33-1.94-.82-2.96,2.35-1.84,2.86-1.84.82-2.96-1.23-1.02-4.09.51-1.23-3.57-.1-3.17-1.94-3.98-3.68-4.49-3.47-4.6-1.32,1h-2.05l-2.96-.79-3.78,1.63-4.19,1.94-3.06,1.53h-3.68l-1.33-2.35-2.35-1.53-1.94-1.53-1.94-.31-.71,2.35,1.74,2.25.41,1.12-1.53,1.74-2.66,1.23-.1,2.35,1.84,1.63,1.53,2.76-1.12,2.86-3.37,2.35-2.25,3.78-.51,1.74-3.78,1.43-3.88,1.63-5.72,2.14h-5.31l-7.97,2.45-5.82,1.02-5.72-3.27-3.78-3.68-2.35-3.06,1.33-4.7-.92-2.04-4.29-2.04-6.03-4.09-3.98-3.57-2.66.92-2.25,2.14-3.17,2.04-3.06,1.53-2.25,2.66-1.33,2.35.82,1.53,2.25,1.33.41,1.53-1.02,2.86-2.96,4.6-1.63,1.94-3.88,1.02h-2.96l-3.37-1.12h-3.78l-4.9,3.47-3.57,4.6v2.45l-3.17,1.23-2.35,1.12-2.96,1.84-4.19-1.23-1.63-1.84-2.55-2.76-2.04-3.88-2.86-2.04-4.19-3.17-3.06-2.14-2.76-1.84-3.98-3.37-.92-2.35,1.23-2.25,1.02-3.47,1.43-4.09-1.33-2.86-1.84-1.23-.1-3.27-.41-1.53-1.63-.2-2.25,3.17-1.53-.41-1.23-1.74.41-1.84-.41-2.04,1.53-1.43-.1-2.35-2.66-1.02-2.25-1.23-2.66-1.74-2.45-1.63-3.47-.1-4.39-1.43-3.88-.1-2.25,1.23-1.02,2.76v2.55l-.82.82-3.47.61-6.23-.1-1.63-.92-2.55.1-3.06,1.12-2.35,2.55-2.25-.41-2.04-1.74-5.11.71-4.09.82-5.41.1-4.29,1.53-2.76-.71-2.55-2.96-1.02-3.68-2.25-1.63-3.78-3.17-3.17-4.8v-4.6l-1.43-3.68-3.47-2.25-2.55.92-1.74-.92-1.84-1.84-3.27-.51-2.35.71-1.33-1.02-1.84-3.17.92-3.57,1.02-3.17-1.94-4.39-3.06-3.68-1.12-2.35-1.74-.2-2.45.41-1.63-1.02-.61-2.86-2.25-2.96-3.17-.2-5.11,1.84-6.33,1.53-7.86.71-2.86.82-2.96,2.25.61,6.64-.31,5.82-1.12,4.49-1.53,2.25-.82,2.35,2.86,6.13,2.86,4.8,2.55,4.09.71,4.7v3.27l-1.74,4.39-2.76,2.35-2.66,1.53-2.25,1.94.41,2.04,1.74,3.47-.61,3.17-2.35,3.06-3.27,1.43-3.78-.1-2.96-.61-2.86.92-1.84,1.33,1.12,4.19,3.17,3.57,3.06,1.74,2.76,3.98,2.45,5-.1,4.7-1.94,3.17-1.02,3.88v2.66l1.23,4.9.1,5.21-.61,3.17-1.12,5,.71,4.09,1.43,3.06,4.39,4.49,2.76,4.09.31,2.14-.51,2.55v3.47l.71,5.72.82,5,2.04,5.82-.61,6.94-.92,4.19.92,5-1.94,2.86-3.37,4.9,1.12,2.04,4.09,2.86,2.86,2.14,2.35,4.49,3.98,1.74,3.37.61,3.17-.51h3.06l1.74-1.53,1.74,1.84,2.66.1,1.23,2.76,1.02,2.14,4.49-1.74,2.66-1.63,1.53-1.53-.71-3.06,1.23-1.74,2.66-1.02,3.68.61,3.06,1.53,3.17,5.51,2.04,4.09,1.43,6.13,1.84,5.41,3.57,3.47,6.74,3.47,4.8,1.76,1.84,1.51v6.13l.92,3.78.61,3.57-1.84,3.17-3.27,1.63-4.29,2.96-1.94,3.06-.41,2.35,2.25,4.6,2.25,2.96,5.41.61,2.96.61,2.86-.92,3.98.1,4.9.2,3.78.92,3.17,2.35,4.29-.92,3.17.1,1.74-2.45.31-1.23-.2-1.94.61-3.88" style={{ fill: mapFillFor("Monteverde") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Monteverde")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Monteverde")} />
                <path id="Barquitos" d="M1000.81,1173.43l1.22,6.13,3.17,4.19,2.76,4.59,1.53,2.56,2.65,1.43,2.86,1.22,3.17-.61,1.94-1.84,2.55-.41.72,1.74,2.55,1.12h2.55l1.53-1.12,2.35,1.12,1.84,2.35,2.86,1.12,3.17-1.53,2.75-.51,3.48,2.04,3.27,1.84,5.41-1.33,3.27-1.63,1.22-1.53-.82-3.17.82-2.55,1.23-1.02,1.53.51h2.14l1.64-1.43,2.35-2.45,1.43-1.74,1.94-.2,1.12,2.24,2.25,1.95,3.27,2.65.71,1.43v4.29l1.33,1.63,1.53.51,4.08-1.02,3.78-1.32,3.37-3.48,2.86-1.32,3.78.51,3.68.2,3.16-1.23,1.54-1.43-.72-2.14-.1-1.94-.41-3.68,1.23-2.65,2.86-3.88,1.94-3.48v-1.83l-1.64-1.33.1-2.76,1.03-2.14-.82-3.58-.1-2.76,1.43-.2,1.73,1.63,1.33,3.78v1.23l3.06,1.22,3.99,1.84,3.47,2.76,2.55,3.78,2.56,3.73,1.12,4.03,2.14,3.68,3.07,2.24,2.45.82,4.49,1.02,3.99.51,3.98-.1,4.08-1.74,4.5-.71,4.08.61,4.19.72,2.55-.1,6.44-3.99,2.55-1.84,3.57-.1,3.17-.2,3.57-1.43,2.46-1.94v-2.86l-1.64-2.25-.82-2.76.41-2.65,1.13-2.45.1-1.33-3.47-3.98-2.56-2.66-2.35-3.68-2.96-2.55-2.86-2.25-1.63-3.77-2.15-3.99-.91-5.61v-4.6l-1.13-3.27-1.43-2.96-1.33-2.66-1.53-5.31-2.55-2.65-1.94-2.86-2.86-2.76-2.66-1.33-2.04-2.04-3.27-4.39-2.55-5.22-1.84-5.4-.61-4.8,1.12-5.11.21-3.67,1.22-2.56,1.33-1.63,1.12-.61,1.54-.72-.31-1.33h-2.04l-1.84.62-.92,1.12-1.53,1.12-1.84.21-4.6-1.64-4.59-1.43-3.27-1.02-5.21-2.14-4.49-3.17-1.64-2.25-2.96-2.45-3.78-1.43-2.86-1.32-2.14.51-1.13-1.43-1.02-2.66-4.8-2.04-3.57-2.15-2.45-1.12-1.23-2.65.31-2.35-.31-2.35-5.92-9.91-4.6-7.25-3.88-5.92-3.37-5.52-6.74-8.68-4.9-5.51-5-7.87-6.54-8.47-5.82-8.48-2.25-4.19-3.37-4.8-.82-2.96.31-3.17,1.94-3.98,2.15-1.33-2.56-5-3.27-5.11-5.31-6.84-7.04-11.74-4.5-7.66-4.8-10.01-2.45-3.78-3.06-1.02-5.31,7.66-3.37,3.98-1.13,3.68-5.92,3.78-1.12-1.74-1.64-5.21-2.35-1.94-2.14.41-2.66,1.53-.81,2.35.3,2.55.92,3.37.41,3.78-2.76,1.74-2.75-.92-3.27-.92-1.74,1.33v2.45l-2.14,2.45.51,4.19-1.84,1.73-4.29,4.39-3.06,2.46-1.84-2.35-1.74-.82-2.76,2.25-2.55-1.23-.82-2.35-.61-1.33-2.25,1.84-.71,1.43-.92.62h-1.22l-3.68,1.94-3.47,5.2-1.13,1.03-2.65-.52-2.86-1.42-3.17.3-3.78.41-3.47,2.25h-6.13l-3.62-1.43-2.91-.31-3.37-2.14h-8.07l-3.88-2.05-3.98-1.73-3.99-1.23-7.96-5-5.62-1.33-2.52-1.01-2.08-.83,1.09,3.01.24.67v3.16l.41,3.88.82,2.76-.21,2.04-1.02,1.54-.82,2.45.92,3.98.11,2.35-1.13,2.35-3.88,2.55,1.64,2.45,1.32.62h3.48l2.04,1.63,2.55,2.25,1.12,3.57-1.83,1.64-2.46,3.06-.33,2.34,1.66,2.77,2.05,1.63,1.63,2.65v1.84l-1.74,2.45-1.94,1.33-1.43,2.35-2.96,2.45-.2,2.55,2.65,3.07,4.7,3.16,1.53-.91,1.43-2.25,1.94,1.22.57,4.6,1.58,1.74,2.35-3.07,2.04-1.12,2.96-1.02,1.84,1.02h2.04l2.86.92,1.63,1.12-.51,2.66v1.73h2.15l3.88-.71,2.04,1.43,1.43,1.53,2.66-2.35,2.35,1.43,2.55.51,1.33-.51,2.75,1.43,2.15-.71,2.35.91,2.35-.4,2.24.92h2.97l2.24,1.63,2.35,2.35,1.53,3.06,3.07,1.23,2.45.41,1.94-.41,1.73,1.02,1.74,1.53h2.86l3.17,1.74,2.86-1.33h2.04l.41,2.04,1.53,1.33,2.55,1.43-1.43,3.57,1.02,2.35-2.24,1.43-1.65-.08-2.23.7-.62,4.18.82,1.74,1.94,5,.92,3.78.82,4.19v2.35l-1.43,1.73-2.86.72-4.19,2.96-3.06,1.12-1.43,2.25-3.99.72-4.59,1.12-2.35-.41-.82-2.14v-3.27l-.61-2.45-1.74-2.66-.92-3.27-1.83-1.12v-2.86l-1.23-1.53-2.86-.31-3.47.82-1.74,2.04-1.43.51-1.33-.61-1.83.1-.92,1.53-.41,2.97.61,2.96,1.74,6.12-3.17,1.13-2.25-.41-2.24,1.84-4.09,4.8-2.35,2.76-.81,1.83-1.84,5.31-.31,7.55h2.35l3.78,3.08h1.53l3.58-2.05,3.77-2.96,2.46-1.84,2.75-1.02,2.76-.61,1.94,1.33,1.33,1.73,2.65,2.34,1.74.93.72,2.76,1.32,2.04.41,1.84-.82,1.74-3.57,3.77-3.37,2.35-.51,1.64,1.94,2.45,3.27,1.94h3.06l1.94,1.33,2.76.51,1.74.51.91,2.24,1.84,1.94,4.7,4.09,2.66,2.35,1.53.71,3.16-.51,1.03-1.84,1.42-.4,2.97.92,1.94,1.32.71,2.76,1.74,1.94,2.86,1.53,2.56,1.84,7.55,3.17,2.96.41,5.31,1.63,5.21,2.55,3.88,3.68.61,2.35-.71,2.14-2.35,1.94-1.23,2.76.31,2.66-1.84,1.22-.71,1.43-.21,2.45v2.66" style={{ fill: mapFillFor("Barquitos") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Barquitos")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Barquitos")} />
                <path id="Isla_Azul" d="M1213.44,1237.26l2.34,2.05,2.76,1.22,4.29.2,4.6-1.12.61-4.29,3.06-.81,3.48-1.33,2.14-1.02,3.58-1.23,1.32-1.79.51-3.52-1.02-1.74-2.65.51-.92,1.84-1.53.72-1.74-.92-2.45-2.86h-2.35l-3.27-.72-2.04-2.45-3.27-3.78v-2.04l2.66-3.37,2.45-3.47,1.33-1.23,1.63-.51,2.65,3.07,2.97,2.14,3.98-.3,5.31-2.56,4.8-1.63,3.47.92,2.66,1.22,3.37-1.22,1.73-3.68-.71-4.7,2.76-2.86,5.1-3.57,1.53-2.96,2.05-4.29.61-4.29v-3.78l.61-1.58,1.74-1.59,2.35-.92.51-2.24v-8.58l.61-1.43,4.8-3.47,3.47-1.33,2.56-.61,2.65-1.54,2.76-1.32,2.25.41,2.04,1.02,3.17,1.22,3.17.1,1.93,1.74,1.84.51,3.37-2.65,2.66-3.07,2.34-2.96,1.64-2.96,2.14-3.58,1.53-3.16,2.56-2.35h2.86l4.02.41,3.13,1.22,4.8.72,4.29-.41,4.9-2.86,2.86-1.74,2.86-.61h8.98l2.76-1.63,1.84-2.96,1.23-.72,2.65-.71,3.68.81,3.47.51,5.51,1.02,8.69,3.48,4.18,2.45,1.94.71,1.94-.61,2.25-2.25,2.04.21,1.74,2.04,2.76,1.53,4.08,1.13,2.35,3.37v4.69l-2.14,4.5-1.03,4.29-.2,3.57,3.37,4.29,2.86,1.12,1.02,1.54v6.74l2.25,2.34,1.73,1.54,2.86,2.65,1.23,2.96v2.45l3.27,3.89,2.55,4.08,1.84,3.27v2.76l.71,3.26,1.33,2.25,1.84,1.94,1.63,1.53,2.25.51v-1.83l-2.35-3.17-1.43-3.57,2.56-.82,2.45,2.45.92,3.37,1.32,4.8v3.68l-2.35,3.88-3.26,2.24-5.93,3.58-3.98,2.86-5,4.19-1.23,2.04-.92,3.16,2.45,2.45,4.6-.1,4.59-5.92,3.78-1.63,4.19,1.73,3.06,1.43,3.78-.41,1.84-2.04,10.21.31v2.96l-1.02,1.12-.61,4.5,1.12,2.45,3.07,3.16.81,2.56v3.47l.62,6.74,1.32,4.49,2.05,2.04.4,1.64v1.94l-2.85,2.86.1,3.06.41,5.31-.82,2.76-1.53,1.43-1.94,2.14-1.23,2.97-.41,1.63-.51,1.02h-1.53l-.71-3.27-1.43-4.69-1.74-2.35-.82-2.45.92-3.07,1.94-4.59.82-3.48.2-6.33-1.84-4.39-3.67-3.78-5.21-4.08h-2.66l-1.83,2.45.81,2.96,1.13,3.68,1.53,5.2,1.84,3.17,1.22,1.74-.92,2.96-2.35,3.98-1.53,3.58-.2,3.37.81,1.32,2.15,1.13h3.27l1.94,1.53,1.43,2.35.2,5-1.33,3.07-2.45,3.77-2.14,2.86-3.27,4.09-2.65,1.12-3.99-1.43-2.24-1.02-3.58-.92-3.37-.3-3.57.92-2.45,2.75-2.05,3.37v3.88l.1,4.09-.61,4.08-1.53,1.94-4.49,4.19-2.97,3.17-5.61,3.37-3.68,3.78-4.08.92-1.74-1.23.61-3.17-2.14-1.73h-1.94l-2.45-1.74-2.76-2.96-3.98-4.08-2.66-1.23-1.94.2-3.57,2.15-1.64.41-1.73-.31-2.15,2.25-1.33,2.75-2.45.62-3.37-1.02-2.65-.11-2.96,1.03-5.11,1.12-5.52.71-2.86.41-3.06-1.63-2.45-3.98,1.12-3.58,2.05-4.29.81-5.21.51-4.29-2.04-2.45-2.55-1.12-3.58,1.53-1.43-.51-3.43-4.9-2.69-3.37-4.09-5.41-1.84-3.68.21-3.27-.11-4.39-3.57-7.15-3.57-4.39-3.07-2.45-1.73-1.13-1.43-1.83-1.54-.41-2.35.81-1.32,2.66-2.45,2.96-2.86,2.55-3.58,2.56-3.06,1.63-1.84,2.96-1.12,2.76.92,1.64,2.45,2.04.71,2.04-.31,3.47-1.53,3.37-3.27,1.94-2.24,1.74-1.23,1.63-1.43,3.17-1.43,4.08-2.75,2.35-2.66,2.35-2.45,1.13-2.96-1.54-2.66-1.12-2.76-2.14-1.94-1.33-1.83.51-3.37,2.04h-2.46l-4.28-.82-3.58-1.83-2.35-3.07-3.16-3.06-4.6-5.31-3.68-1.33h-6.74l-4.59-.51-1.53-1.94-.31-7.15-.1-3.17-2.35-2.96-3.68-1.63-2.86-1.23-.51-1.73-1.73-3.07-2.76-3.78-2.56-2.45-2.55-3.27-3.37-3.77-2.76-2.35-2.45-2.66-1.33-5.21.72-1.63,4.9-.1,2.86.2,3.47-3.68,4.09-3.06,2.76-3.27,2.86-1.94" style={{ fill: mapFillFor("Isla_Azul") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Isla_Azul")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Isla_Azul")} />
                <path id="Dorado" d="M932.18,1534.15l-2.45-3.27-.62-8.07-1.12-6.94.92-6.74,2.65-4.91-.2-4.39,1.02-2.65,1.02-.1,1.64.3,1.22-.71.92-2.45.61-2.15-1.73-2.35.3-3.67.31-2.46-.61-5-.51-2.86-1.23-2.86-.31-2.55.92-3.47v-5.62l-1.02-1.84,1.02-3.98-.61-2.56,2.86-3.67v-3.17l1.94-2.65.61-4.29-3.06-4.5-1.94-3.47-2.76-.71-2.55-2.46-2.66-2.85-3.26-5.52-3.73-4.29-5.06-3.88-4.8-2.99-4.9-2.01-8.68-1.64-12.26-1.63-3.47-1.43-3.67-1.33-4.4-2.14-5.41-4.19-3.47-4.39-4.09-6.03-2.65-6.74v-4.49l-1.13-.31-2.24,2.35-1.23,2.14-3.06.92-4.29,1.23-1.94-1.12-.82-3.78-1.53-1.33-2.04-3.47-1.23-3.99-1.63-.4-1.84-1.74-1.74-4.09,1.13-1.32-1.84-3.48-1.53-1.94-3.68-1.63v-1.33l4.29-.81,3.98-.31,2.86,1.02,2.25.82,2.86.41,3.27-.21,3.37-.2,1.83-.41,2.66-3.07,1.84-.3,1.53,1.22,2.86-.3,2.25-1.13,1.63-6.23,1.33-1.83-.72-3.78,2.05-2.45,2.96-1.23,3.27-4.08-.21-3.89,1.53-.91-.2-2.76.82-1.74,3.26-.51,2.46.61h2.45l1.94,1.23,2.24,1.12,2.41-.51,2.7-.81,1.33.51,1.12,1.73,1.84,2.04,2.14.21,1.54,1.12,2.45,2.86,2.86.82,1.12,2.35,4.8,1.02,1.84,1.22,4.29-.51,6.64-1.43,1.94-2.24,1.43-.62,2.14-.1.92-.92,1.74-.92,2.24-.2,4.5-.2,2.04-1.03,2.96-2.04,2.86-2.96,3.06-3.47,4.09-1.94,3.78-.51,1.84-1.43,3.06-1.33,1.94-.31,1.23-1.53,2.35-2.86,1.73-2.25,2.96-2.75,5.72-3.78,3.99-1.33,3.57,1.33,3.17-1.74,1.83-2.55,2.46-1.33,3.77-.3,2.86-1.33,2.86.81,2.25-.4,1.43-2.56,3.06-.51,2.86-2.24,2.66-2.86,3.37-.51,4.29-2.15,1.33-2.76,1.02-1.84-.11-2.75-2.24-2.86-1.84-2.66v-2.04l.92-2.66-1.02-2.34-2.56-3.78-5.41-2.15-3.47,1.74-3.58-.41-2.24-2.14-2.66-.92-1.94.61-1.12-1.94-.72-3.37.31-5.11,2.66-1.73,1.02-2.76,1.22.3.62.31,1.12-.82.1-2.14-1.63-2.76-.92-3.16-2.15-4.5-2.04-1.94-2.76-1.43-1.94-2.45-2.35-5.82-2.14-1.53-1.94-1.84-.61-2.35,1.32-1.43,1.84-.2h1.64l.2-2.66,2.14-2.45-.51-2.76-1.94-.61-.2-1.74,1.53-2.75.72-2.25.61-3.78-1.94-2.76-.21-3.98.21-4.6,1.94-3.67,2.96-.82.41-1.43,1.12-1.12,3.07,5.51,1.22,6.13,3.17,4.19,2.76,4.59,1.53,2.56,2.65,1.43,2.86,1.22,3.17-.61,1.94-1.84,2.55-.41.72,1.74,2.55,1.12h2.55l1.53-1.12,2.35,1.12,1.84,2.35,2.86,1.12,3.17-1.53,2.75-.51,3.48,2.04,3.27,1.84,5.41-1.33,3.27-1.63,1.22-1.53-.82-3.17.82-2.55,1.23-1.02,1.53.51h2.14l1.64-1.43,2.35-2.45,1.43-1.74,1.94-.2,1.12,2.24,2.25,1.95,3.27,2.65.71,1.43v4.29l1.33,1.63,1.53.51,4.08-1.02,3.78-1.32,3.37-3.48,2.86-1.32,3.78.51,3.68.2,3.16-1.23,1.54-1.43,1.02-.91,4.19-.72h1.22l1.02.72,2.76.81,5.51,1.74,2.15.82h.92l1.22.61.51,1.63.41.82v.92l-.81,1.22.2.72,1.84.71h2.14l3.27.62,1.53,1.22h1.53l2.35-.61,1.64-1.33,2.04-2.14.82-2.2v-1.58l.71-.31,1.43.41h3.07l2.55-.2,1.94-.31,2.96-.1,2.25-.1,2.04.3.61,1.13-1.63,2.24-1.53,2.66-2.15,4.9-1.12,5.31-.61,4.7.71,3.98,1.23,4.5,1.63,5.61,5.21,6.23,1.74,2.1v1.88l-2.76.72-5.01-2.6-5.2.46-3.58.4-1.22-.86-5.01,1.37-3.88.72-4.7-.72-2.04-.91-4.19-.46-2.86-1.89-3.98-.41h-3.47l-2.15-2.61-3.57-1.17-1.23.2-3.06,2.45-3.78,3.43-3.06,3.01-3.78,2.96h-2.15l-2.45-1.84-.92-3.27v-2.65l-1.02-1.13-1.02.82-.71,1.64-1.84,1.53v6.74l.92,4.39-2.56,2.76-1.32,1.94v1.02h1.94l4.69-1.12,3.07-2.46,3.78-1.53,4.08-2.35,3.68-.71.71,1.53-.51,2.96-1.22,3.68-1.02,3.98-.41,6.23-.1,7.15,1.02,5.41,2.14,9.3,1.74,6.84,2.65,5.21,3.47,6.02,4.6,6.23,5.41,7.66,1.08,1.74.56,2.96,1.02,2.45,1.12,2.15-1.63,3.06-2.86,2.96-1.02,3.07-.1,3.67,1.12,6.64,1.79,6.84,2.29,4.07,2.05,4.61-1.33,3.37-.31,2.15.51,2.65,2.15,5.62,2.65,4.8,2.05,4.19,1.32,2.35.41,2.65-1.73,4.19.3,5.11,1.02,5.51,2.76,6.33,3.68,6.54,1.22,2.86,3.27,4.19,4.09,3.98,2.55,2.04,2.45,1.74.31,3.16-.21,3.07.21,3.57,2.04,2.86,2.35,2.76,2.24,1.94,3.48,1.33.81,1.02v3.68l1.03,2.34,2.65,3.17,3.27,2.96,3.16,3.58,2.46,1.94,3.57,3.98.92,2.04v1.33l-1.84.92-1.53,2.76-.82,2.04.82,2.86,1.84.92,2.65,1.33,1.02,1.83,1.03,2.35,2.96,2.76,3.78,2.14,3.26,2.97,2.97,2.86-.41,2.35-4.39,2.24-6.54,3.27-6.23,3.98-5.92,2.25-6.03,1.53-4.7-.51-3.37-2.04-4.18.3-2.66,1.54-2.76.81-5.51.41-5.11-1.22-3.47-.92-5.01-1.84-6.23-2.86-7.14-3.47-7.56-6.13-3.98-7.15-4.7-7.76-3.17-.72-3.06.21-2.25.82-2.55.1-5.11-.31-2.25-.61-3.06,1.53-1.74,2.66-3.57,3.26-3.17.31-4.49-1.53-4.9,1.84-4.39.51-4.39.92-6.34,3.98-7.04,5.92-7.76,6.95-2.66,2.86-3.68,3.57-2.24,2.04-3.78,1.94-2.66,1.84-3.27.92h-3.47l-3.67-1.12-1.13-2.15-2.04-1.73-2.15.1-3.67,1.12-4.39,1.94-10.11,2.66-5.21,1.12-17.36,2.76-8.17,2.14-6.34,1.84-6.43,1.23h-4.6l-7.55-.51" style={{ fill: mapFillFor("Dorado") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Dorado")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Dorado")} />
                <path id="Epuquen" d="M825.66,1351.24l-4.19,1.94-4.39,2.75-3.37,2.76-3.27,2.45-2.55,2.35-1.23,3.47-.92,5.11v3.17l-.92,4.18v1.84l1.02,3.68,2.46,6.23,2.34,3.57,1.74,2.15,2.86,2.45,4.49,1.53,1.03,1.23,2.14,2.24,1.74,3.78.4,5.52,1.23,4.29,3.17,4.29,2.55,2.96.71,4.18v4.6l-10.72,6.23-11.03,4.7-7.05.61-7.45-7.66-5.62-7.66-6.84-7.76-5.52-2.14-9.09-1.33-6.74-3.07-4.9-4.29-1.33-1.94-2.34-5.41-2.66-4.29-1.84-4.08v-6.34l-.81-4.18-2.15-2.56-4.39-5.1-4.19-1.74-5.41-1.22-2.66-3.48-1.53-6.23-3.16-3.57-4.6-2.96-4.6.3-3.06,3.58-3.57,1.33-8.99,1.02-4.9.92-6.64,4.49-6.13.82-3.68-1.64-4.8.72-3.77,2.35-3.89,4.08-3.37,1.84-4.9.21-5.82.91-3.88-.3-3.06-2.86-2.05-7.87-1.73-4.8v-4.18l-1.13-4.39.62-3.78-.62-3.37-3.26-2.86h-3.07l-1.63,1.43-1.23,3.06-2.86,1.53-3.47-.2-1.84-2.04-1.02-3.07v-4.29l-.51-2.24-1.74-2.05-2.86-.51-3.16,2.15-.72,3.16-1.73,3.78-3.37,2.45-2.96,2.45-.82.72v1.53l1.12,2.96,1.13,2.45.91,3.27-1.32,2.66h-3.17l-2.96-1.43-1.74-2.25-2.65-1.43-3.58,1.43-3.06,1.74-2.45,3.37-.51,3.78.61,7.86.1,4.7-1.53,2.45-3.78,1.73-6.23-.3-4.49.71-5.52,3.27-5.92,5.01-3.57,1.73-2.35-1.53-2.05-3.06-1.83-5.01-.72-4.59-3.68-4.91-3.88-2.75-4.39-1.13-6.84-1.53-5.11-.61-3.47-2.96-1.74-2.05-.91-2.24,2.86-2.86,2.04-3.27.92-4.09,1.43-7.55,1.94-4.39,3.98-2.97,3.57-2.86,4.7-2.96,7.56-4.18,5.41-2.56,9.19-4.39,4.91-2.45,8.78-4.9,7.66-4.29,7.05-6.64,3.67-4.7,3.58-5.72,2.45-5.82,4.49-7.56,3.37-5.41,2.76-5.41,3.06-6.13,2.15-4.29,3.98-4.49,5.62-6.03,3.98-3.16,3.37-2.35,3.88-1.64,4.5-1.83,3.98-2.35,4.49-3.68,3.98-4.7,3.38-4.59,3.06-4.19,3.88-2.86,4.8-3.17,8.07-3.16,5.41-2.66,6.02-2.17,6.13-2.22-1.43-3.78-1.22-3.88.1-2.65.92-2.25.61-1.53-.51-2.25-2.86-2.14-1.22-.52-3.99-1.53-1.22-1.12-3.17-1.74-2.14-3.26-2.25-5.83-.61-3.06.2-2.04,1.53-3.47,1.33-2.05-.61-2.24-2.15-2.15-1.53-.71-3.67-.41-2.66-1.23-2.65-1.63-2.35-4.5-1.02-3.1-1.23-5.68-.1-3.16-3.17-4.09-3.16-3.68-1.13-1.73-2.24-2.15-2.15,1.23-2.42.88-2.28-1.9,1.74-5.31-.61-2.35,2.45-3.99,1.63-1.12.31-4.39-1.02-2.45-3.58-3.68-.71-7.56-1.13-5.61-2.04-2.25-1.94.1-1.74-3.16-1.12-1.53.51-2.76,1.23-3.99-.51-.81.3-2.45,2.15-3.48,1.53-1.94,1.02-5.82.82-3.98-.21-1.74-1.22-1.12-.61-2.04-1.84-1.43-.21-2.96v-2.46l1.23-1.42.1-2.97-1.33-2.04v-2.35l2.76.72,2.04,1.63,2.25-.82,3.47,1.54,1.74,3.47,1.33,3.98h7.04l1.84-1.12,1.12-3.78,1.43-1.23,3.07,1.23,1.73,2.55,1.94,1.43,1.23,1.53,2.55.41,2.86.41h5.72l1.84,1.63.61,1.43v1.95l1.02,2.24,1.84,1.13h3.27l3.98-1.43,3.37-.62,3.48.41,2.14.92,1.63.72,4.7-1.84,2.86-2.15,2.25-4.39.71-4.9-.92-2.86.92-2.15,1.94-2.04,2.25-1.12,2.66,1.12,2.45-.61,3.37-2.25,5.61-2.04,3.07-.92,2.96,1.12,3.27-.4,3.88-.72,5.41-.51,2.15.51v5.52l-.62,1.83-3.06,4.5-1.43,3.06-.1,2.35,1.53,2.14,1.74,2.46,1.32,2.04.62,4.29,2.04,1.84,1.53.92.82,2.96,1.02,4.8,1.33,2.55,1.84,1.02,1.43.72,1.22,1.53,1.84.51,4.08.71,1.43.82,1.13,1.74,1.12,3.16v3.27l2.35,3.37.51,2.04.72,2.66,2.14,2.76,1.74,2.86,2.96,1.53h3.57l5.01-.61,2.55-1.84,2.86-.11,4.29.92,3.06-1.22,3.58-1.33,3.67-.51,3.07-1.94,3.57-1.12,5.41,1.22,5.01.72,2.96-.62,4.8-1.73,2.86-.72,3.47-.92,3.58-2.45,4.29-1.84,3.78-1.43,3.67-.4,2.96.4,3.07-.3,3.37-.31,2.14,1.43,5.21,1.74,1.84-.1,1.84-2.66,2.45-1.74,2.14-.1,3.27.82,1.53,1.33,1.43,3.06,1.43,1.33,2.56.2,2.34.92,2.05,1.74,2.86,1.33,2.24,1.72h4.19l3.78,3.08h1.53l3.58-2.05,3.77-2.96,2.46-1.84,2.75-1.02,2.76-.61,1.94,1.33,1.33,1.73,2.65,2.34,1.74.93.72,2.76,1.32,2.04.41,1.84-.82,1.74-3.57,3.77-3.37,2.35-.51,1.64,1.94,2.45,3.27,1.94h3.06l1.94,1.33,2.76.51,1.74.51.91,2.24,1.84,1.94,4.7,4.09,2.66,2.35,1.53.71,3.16-.51,1.03-1.84,1.42-.4,2.97.92,1.94,1.32.71,2.76,1.74,1.94,2.86,1.53,2.56,1.84,7.55,3.17,2.96.41,5.31,1.63,5.21,2.55,3.88,3.68.61,2.35-.71,2.14-2.35,1.94-1.23,2.76.31,2.66-1.84,1.22-.71,1.43-.21,2.45v2.66l-1.12,1.12-.41,1.43-2.96.82-1.94,3.67-.21,4.6.21,3.98,1.94,2.76-.61,3.78-.72,2.25-1.53,2.75.2,1.74,1.94.61.51,2.76-2.14,2.45-.2,2.66h-1.64l-1.84.2-1.32,1.43.61,2.35,1.94,1.84,2.14,1.53,2.35,5.82,1.94,2.45,2.76,1.43,2.04,1.94,2.15,4.5.92,3.16,1.63,2.76-.1,2.14-1.12.82-.62-.31-1.22-.3-1.02,2.76-2.66,1.73-.31,5.11.72,3.37,1.12,1.94,1.94-.61,2.66.92,2.24,2.14,3.58.41,3.47-1.74,5.41,2.15,2.56,3.78,1.02,2.34-.92,2.66v2.04l1.84,2.66,2.24,2.86.11,2.75-1.02,1.84-1.33,2.76-4.29,2.15-3.37.51-2.66,2.86-2.86,2.24-3.06.51-1.43,2.56-2.25.4-2.86-.81-2.86,1.33-3.77.3-2.46,1.33-1.83,2.55-3.17,1.74-3.57-1.33-3.99,1.33-5.72,3.78-2.96,2.75-1.73,2.25-2.35,2.86-1.23,1.53-1.94.31-3.06,1.33-1.84,1.43-3.78.51-4.09,1.94-3.06,3.47-2.86,2.96-2.96,2.04-2.04,1.03-4.5.2-2.24.2-1.74.92-.92.92-2.14.1-1.43.62-1.94,2.24-6.64,1.43-4.29.51-1.84-1.22-5-1.43-.92-1.94-2.86-.82-2.45-2.86-1.54-1.12-2.14-.21-1.84-2.04-1.12-1.73-1.33-.51-2.7.81-2.41.51-2.24-1.12-1.94-1.23h-2.45l-2.46-.61-3.26.51-.82,1.74.2,2.76-1.53.91.21,3.89-3.27,4.08-2.96,1.23-2.05,2.45.72,3.78-1.33,1.83-1.63,6.23-2.25,1.13-2.86.3-1.53-1.22-1.84.3-2.66,3.07-1.83.41-3.37.2-3.27.21-2.86-.41-2.25-.82-2.86-1.02-3.98.31-4.29.81v1.33l-.61.82" style={{ fill: mapFillFor("Epuquen") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Epuquen")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Epuquen")} />
                <path id="Lombardia" d="M177.45,1465.31l1.02,4.8,1.33,6.23-.41,5.82-.77,6.33-2.81,3.88-1.94,4.29-5.21,3.06-7.05,1.63h-12.36l-3.37,1.43-2.66,2.76.61,1.74,3.27,1.74,5.82,3.06,4.7,2.55,4.49,4.6,3.37,3.47s3.17,1.02,2.86,2.66-1.94,2.96-1.94,2.96c0,0-1.23,1.53-1.84,3.06s-.2,5-.2,5l1.02,4.09,1.23,2.14.2,2.45.51,4.6-1.12,4.9-2.04,4.9-5,4.8-6.43,2.66-3.17,1.02-2.66.61h-2.66l-4.37,1.12-2.78,1.74-4.8,1.84-3.78.61h-6.64l-3.78-1.33h-2.55l-3.68,1.33-3.06,6.03-3.88,4.6-3.27,3.17-5.51,3.27-6.54,2.14-5.51.82-4.7,1.33-4.7,2.86-3.68,3.17-.51,2.04,1.02,2.35,6.03,3.57,6.23,1.33,5.41-1.33,5.92-2.86,3.27-3.27,5-1.63,5.72-.51h5.21l6.64.92,5.92,3.88,1.53,4.39,1.23,4.8.41,3.78.61,3.54,2.55,2.18,4.29,1.33,3.47,1.02,3.68,1.33,3.98,1.94,2.14,2.55,2.55,2.04.92,2.14.31,3.57-.51,5-3.06,3.68-2.55,1.94-3.37,2.35-4.19,1.84-5.41,1.43-3.57.82-.92,1.53-.1,1.74,1.43,1.33,2.35,1.63.92,1.94,1.43,3.06v5.31l-2.04,4.09-4.6,3.78-1.94,1.84v1.53l1.84,1.43,7.05,1.63,5.72.61,5,.61,4.39,3.57,4.19,4.29,3.88,4.9,3.06,2.25h12.36l6.54-2.86,5-1.12,7.97-2.04,3.17-2.86v-5.31l-2.76-5.11-.41-6.33.51-5.51,3.17-4.9,3.88-6.03,3.98-3.17,2.76-2.45.51-4.7.71-5.72,2.35-4.8,3.98-6.03,3.17-1.53,4.09-1.43,5.51-.31,4.7,1.23,4.19.51,6.43,2.66,5.11,3.06,2.55.41,4.9.1,4.09-1.94,4.09-2.55,4.19-3.06,5.92-3.47,2.25-.82,5.62-.61,3.37.2,4.49-1.63,4.8-1.43,3.17-2.04,2.76-2.76,3.78-1.74,3.27-.92,5.21.51,5.11,1.12,2.35,3.13,1.94,3.3,1.63,4.39v3.68l1.63,2.55,4.49,1.63,5.11-.1,3.98-1.53,5.21-6.03,4.09-2.96,4.39-1.94,5.31-1.23,6.23.31,4.29.82,3.47,1.94,4.29,2.76,3.57,3.37,2.66,6.23,3.37,4.6,2.86,2.35,4.7,1.23,5.92-.41,4.8-.41,6.23-3.57,6.03-4.9,5.51-3.47,4.6-2.96,6.13-1.94,3.57-1.33,6.84-.51,10.21.82,6.13,2.25,3.17,1.63h3.98l3.98-2.66,6.54.51,9.29-.51,5.72-.61,5.21-2.86,4.9-3.27,3.68-4.6,1.84-1.63,3.78-.92,5.62,1.12,7.56.2h7.25l4.8-.31,4.7-1.63,6.64-2.66,5.11-4.6,3.98-4.39,4.7-4.49,5.72-4.09v-2.55l-1.84-4.49-4.39-3.47-4.7-2.55-3.78-3.37-2.66-3.06-1.02-3.88,1.74-5.72.41-7.86,4.19-3.37,6.74-3.37,7.05-4.19,2.14-2.55,1.43-4.8-.51-3.47-.31-3.47,1.84-3.37,3.37-.82,3.78.1,4.8-.31,4.29-4.19,4.19-6.23v-4.6l-.92-4.29-2.04-2.55-5.82.92-5.11,1.94-3.98,2.66-3.37.41-4.49-1.84-3.17-2.04-4.09-1.23-3.47.92-2.76,2.45-3.47.41-3.68-3.57-3.37-2.86-4.39,1.12-3.27,2.04-4.09,3.06-5.92,2.35-5.72-.31-4.49-2.66-3.68-2.35-3.27-.2-4.09,1.53-2.55-.92-2.25-2.86-2.76-1.23-4.19.61-5.41,1.33-5.31-1.94-3.47-5.31v-5.11l3.27-5.51,1.84-3.27,2.35-4.8.51-2.86-.61-4.29-2.96-4.19-3.57-4.8-1.33-5.41,1.33-4.49,2.96-3.06,4.29-2.14h2.66l4.6,4.49,3.57,2.14,5.82-1.23,3.98-5.41,1.74-6.13-1.63-5-2.55-3.88-.31-2.35,1.02-2.14,4.49-.82,4.09,1.12,3.17-.51,3.06-2.86,6.43-6.43,3.27-3.88,4.19-5.41,5.51-4.7,6.84-3.98,5.92-5.92-2.35-1.53-2.04-3.06-1.84-5-.71-4.6-3.68-4.9-3.88-2.76-4.39-1.12-6.84-1.53-5.11-.61-3.47-2.96-1.74-2.04-.92-2.25h-2.25l-2.66-1.84-2.04-4.29.2-5.41-.82-4.49-2.04-1.43-3.06-.92-4.39-2.76-2.35-3.17-1.63-3.57-5.51-6.43-4.09-1.02-4.49-2.04-3.68-5.62-3.17-3.68v3.57l-2.14,3.57-2.66,5.31-2.25,3.78-4.39,1.63-4.8,2.96-2.14,3.98-3.17,1.12-7.25-1.12-2.14.51-1.53,4.19v8.99l-1.12,2.04-3.27.71-5,1.33-4.6,1.84-3.57,1.94-3.78.31-3.98-.61-3.37-2.25-3.57-.51-3.06,1.84-2.76,3.57.41,2.96,3.57,7.15v7.05l-2.76,4.49-2.76.82-6.13.2-10.11-.1-5.62-.51-7.76-.51-6.54,1.02-3.17,1.43-3.78-1.94h-4.7l-2.25.92-5.31.31-2.96-.41h-4.7l-2.86-.61-1.94.61-1.12,3.98-1.33,3.06-3.27,2.55-3.37,2.35-2.55,3.57-.92,3.98v3.57l1.94,3.68,2.96,2.66,4.49,1.63,3.04,1.6.44,2.24-5.07-.13-3.31,1.61-6.03,1.23h-4.09l-3.78-.41-3.06.31-2.96,1.23-3.78,3.27-4.09,1.84-4.39.71-3.88.41-4.49-.51-4.7-2.66-5.62-2.96-4.6-2.66-5.33-4.5-2.13-3.47-1.94-4.09-3.57-3.57-3.27-1.63-3.68-2.66-5.1-4.91-2.38-5.22-.48-4.47-1.02-5.21-.07-4.28-1.9-1.84-2.53.92-4.7,3.47-4.8,2.96-5.82,1.23-5.62-.51-3.06-.41-2.96-1.23-4.39-3.37-3.06-2.04-4.39-.82-2.66,1.84-2.45,2.55-.31,2.96,4.49,4.39,2.35,5v3.88l-1.12,2.76-1.63,2.96-1.84,2.35-2.45,2.45-1.94,1.74-1.74,1.74-.41,2.25-.2,6.03-1.33,4.39-2.96,3.88-3.27,4.8-2.86,2.96-3.68,2.96-2.55,2.86-2.25,3.57-.81,3.05v3.89l1.12,2.96,1.49,1.62,1.88,4.5,1.33,1.33v.02Z" style={{ fill: mapFillFor("Lombardia") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Lombardia")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Lombardia")} />
                <path id="Rucanehuen" d="M571.67,1593.99l3.77-.71,3.17-1.63,4.6-2.46,3.77-2.45,3.89-.92h4.8l2.86.51,3.77.82,3.99,2.15,3.78,4.08,1.73,4.09v5.41l.72,2.76,1.94,1.32,3.37,1.43h4.18l6.03.82h7.97l6.12.51h5.83l2.14.51h1.84l1.73-2.04,4.19-4.19,2.96-2.45,3.37-1.12,4.5-.72,5.72.62,3.88,1.02,5.72,2.35,3.26,3.26,3.48,3.27,3.98,6.95,2.96,3.78,3.37,5.61,2.86,6.23,1.02,4.19,2.04,5.92,2.35,6.23,6.64,8.58,4.09,2.45,5,1.94,7.25,2.56h4.7l4.9-2.45,4.5-5.42,2.96-3.37,3.57-4.29,5.11-2.96,4.49-1.43,4.09-1.33,2.96-2.24,2.96-1.74.82-4.49.92-6.13.71-3.57,3.88-3.99,3.07-3.27,1.02-3.88.71-4.8.82-4.35,2.25-3.71,4.69-3.99,3.99-2.96,5.41-1.74,6.94-1.43,7.97-.2,6.74.61,8.17,2.05,8.07,6.43,1.94.82,3.17-1.33,1.94-1.74,2.14-1.63,6.03-.21,7.96.31,3.47-.71,2.86-3.07,2.35-9.6-1.32-7.04-3.37-10.32-2.76-9.09,2.04-3.88,1.74-2.96,4.49-5.82,4.7-3.17,5.41-.41,5.82,2.25,4.6-.41,11.23-2.86,11.54-3.57,5.06-1.53h6.69l5.72.1-2.45-3.27-.62-8.07-1.12-6.94.92-6.74,2.65-4.91-.2-4.39,1.02-2.65,1.02-.1,1.64.3,1.22-.71.92-2.45.61-2.15-1.73-2.35.3-3.67.31-2.46-.61-5-.51-2.86-1.23-2.86-.31-2.55.92-3.47v-5.62l-1.02-1.84,1.02-3.98-.61-2.56,2.86-3.67v-3.17l1.94-2.65.61-4.29-3.06-4.5-1.94-3.47-2.76-.71-2.55-2.46-2.66-2.85-3.26-5.52-3.73-4.29-5.06-3.88-4.8-2.99-4.9-2.01-8.68-1.64-12.26-1.63-7.14-2.76-4.4-2.14-5.41-4.19-3.47-4.39-4.09-6.03-2.65-6.74v-4.49l-1.13-.31-2.24,2.35-1.23,2.14-7.35,2.15-1.94-1.12-.82-3.78-1.53-1.33-2.04-3.47-1.23-3.99-1.63-.4-1.84-1.74-1.74-4.09,1.13-1.32-1.84-3.48-1.53-1.94-3.68-1.63-.61.82-4.19,1.94-4.39,2.75-3.37,2.76-3.27,2.45-2.55,2.35-1.23,3.47-.92,5.11v3.17l-.92,4.18v1.84l1.02,3.68,2.46,6.23,2.34,3.57,1.74,2.15,2.86,2.45,4.49,1.53,3.17,3.47,1.74,3.78.4,5.52,1.23,4.29,3.17,4.29,2.55,2.96.71,4.18v4.6l-10.72,6.23-11.03,4.7-7.05.61-7.45-7.66-5.62-7.66-6.84-7.76-5.52-2.14-9.09-1.33-6.74-3.07-4.9-4.29-1.33-1.94-2.34-5.41-2.66-4.29-1.84-4.08v-6.34l-.81-4.18-2.15-2.56-4.39-5.1-4.19-1.74-5.41-1.22-2.66-3.48-1.53-6.23-3.16-3.57-4.6-2.96-4.6.3-3.06,3.58-3.57,1.33-8.99,1.02-4.9.92-6.64,4.49-6.13.82-3.68-1.64-4.8.72-3.77,2.35-3.89,4.08-3.37,1.84-4.9.21-5.82.91-3.88-.3-3.06-2.86-2.05-7.87-1.73-4.8v-4.18l-1.13-4.39.62-3.78-.62-3.37-3.26-2.86h-3.07l-1.63,1.43-1.23,3.06-2.86,1.53-3.47-.2-1.84-2.04-1.02-3.07v-4.29l-.51-2.24-1.74-2.05-2.86-.51-3.16,2.15-.72,3.16-1.73,3.78-3.37,2.45-2.96,2.45-.82.72v1.53l1.12,2.96,1.13,2.45.91,3.27-1.32,2.66h-3.17l-2.96-1.43-1.74-2.25-2.65-1.43-3.58,1.43-3.06,1.74-2.45,3.37-.51,3.78.61,7.86.1,4.7-1.53,2.45-3.78,1.73-6.23-.3-4.49.71-5.52,3.27-5.92,5.01-3.57,1.73-5.93,5.93-6.84,3.98-5.51,4.7-4.19,5.41-3.27,3.88-6.43,6.43-3.07,2.86-3.16.51-4.09-1.12-4.49.82-1.02,2.14.55,2.73,2.31,3.5,1.63,5.01-1.74,6.12-3.98,5.42-5.82,1.22-3.58-2.14-4.59-4.5h-2.66l-4.29,2.15-2.96,3.06-1.33,4.5,1.33,5.41,3.58,4.8,2.96,4.19.61,4.29-.51,2.85-2.35,4.8-1.84,3.27-3.26,5.52v5.1l3.47,5.31,5.31,1.95,5.41-1.33,4.19-.62,2.76,1.23,2.24,2.86,2.56.92,4.08-1.53,3.27.2,3.68,2.35,4.49,2.66,5.72.3,5.92-2.35,4.09-3.06,3.74-2.17,3.92-1,3.37,2.86,3.67,3.58,3.48-.41,2.75-2.45,3.48-.92,4.08,1.22,3.17,2.05,4.49,1.84,3.37-.41,3.98-2.66,5.11-1.94,5.82-.92,2.04,2.55.92,4.29v4.6l-4.18,6.23-4.29,4.19-4.8.3-3.78-.1-3.37.82-1.84,3.37.31,3.47.51,3.47-1.43,4.8-2.15,2.56-7.05,4.18-6.74,3.37-4.18,3.37-.41,7.87-1.74,5.72,1.02,3.88,2.66,3.06,3.78,3.37,4.7,2.56,4.39,3.47,1.84,4.49v2.55l1.94-1.43" style={{ fill: mapFillFor("Rucanehuen") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Rucanehuen")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Rucanehuen")} />
                <path id="Aucahue" d="M1013.06,1648.73l-.41,6.54-.82,5.41-2.76,7.76-1.74,5.11-2.86,7.05-1.12,9.4.61,9.5,1.53,7.25,2.76,6.13,2.14,6.84.71,9.19-.31,8.78-2.25,14.4-2.86,8.68-6.23,12.87-5.31,9.7-7.25,9.19-10.11,10.01-5.82,6.64-6.54,6.84-7.56,6.49-7.97,7.5-4.7,4.8-4.39,4.39-6.03,7.76-3.27,3.78-3.68,2.25-3.57,1.12-3.68-.1-7.35,1.33-6.74,2.25-8.99,6.54-6.13,2.25-7.05,1.23-8.07.51h-6.74l-4.19-1.43-5.82-2.25-4.6-3.98-4.49-6.03-1.84-4.09-1.12-6.23-.41-7.25,1.33-5,.71-5.21,1.74-4.13v-5.77l-1.02-5.21-1.94-3.88-4.29-3.57-4.39-1.74-4.7-1.12-3.57-1.43-3.88-2.66-4.19-4.09-6.03-1.84-5.92.71-4.8,1.63-4.19,3.17-5.62,5.41-5.72,1.94-7.25-.61-2.66-2.55-.82-2.55,1.84-3.57,1.63-3.06-.1-2.86-.51-4.49v-3.57l1.84-3.98,3.27-2.66,3.37-1.63,3.98-2.45,2.76-2.25c2.76-2.25,1.94-2.35,1.94-2.35l.82-2.96,2.14-4.49,4.29-3.27,4.7-2.55,5.21-2.76,4.6-1.63,2.55-.51,5.92.51h6.33l5.92-2.14,4.09-3.98,3.47-3.57,2.14-3.68,2.14-4.8.41-4.8-.31-4.09-2.45-4.7-.2-2.96,1.53-2.66,3.98-5,1.94-4.39,1.23-5-.41-4.19-1.63-4.6-4.8-4.29-4.39-2.25-3.06-.61-2.66-1.43-1.33-2.04.2-3.98-1.02-6.13-.82-4.19.41-3.27,1.94-3.47,3.78-3.68,1.84-3.17.51-3.68-.61-4.29-.51-3.68-.61-2.96-.51-3.57.41-5.62.71-2.69.61-3.54-.51-3.88-1.74-4.09-2.14-3.27-1.84-3.68-.51-2.96,3.17-1.33,1.94-1.74,2.14-1.63,6.03-.2,7.97.31,3.47-.71,2.86-3.06,2.35-9.6-1.33-7.05-3.37-10.31-2.76-9.09,2.04-3.88,1.74-2.96,4.49-5.82,4.7-3.17,5.41-.41,5.82,2.25,4.6-.41,11.23-2.86,11.54-3.57,5.06-1.53h6.69l5.72.1,7.56.51h4.6l6.43-1.23,6.33-1.84,8.17-2.14,17.36-2.76,5.21-1.12,10.11-2.66,4.39-1.94,3.68-1.12,2.14-.1,2.04,1.74,1.12,2.14,3.68,1.12h3.47l3.27-.92,2.66-1.84,3.78-1.94,2.25-2.04,3.68-3.57,2.66-2.86,7.76-6.94,7.05-5.92,6.33-3.98,4.39-.92,4.39-.51,4.9-1.84,4.49,1.53,3.17-.31,3.57-3.27,1.74-2.66,3.06-1.53,2.25.61,5.11.31,2.55-.1,2.25-.82,3.06-.2,3.17.71,4.7,7.76,3.98,7.15,7.56,6.13,7.15,3.47,6.23,2.86,5,1.84,3.47.92,5.11,1.23,5.51-.41,2.76-.82,2.66-1.53,4.19-.31,3.37,2.04,4.7.51,6.03-1.53,5.92-2.25,6.23-3.98,6.54-3.27,4.39-2.25.41-2.35,1.94.41h1.74l1.84.71,1.63,2.14,1.23,4.09,2.35,3.88,2.96,2.76,4.7,2.45,3.17,1.94,2.66,2.76,2.86,3.27,2.66,1.12,5.72.51,6.54-.51,9.8-2.25,6.13-1.33,4.7-.92,4.39-1.43,4.8-4.19,4.8-5.21,5.62-4.29,5.21-1.53,5.92-1.12,4.19.31,2.35,1.23.61,3.17-1.12,6.43-.51,3.68-.61,4.19-1.63,5.31-1.43,2.55-.51,6.23-1.02,5.51v4.29l-2.04,2.76-5,5.41-2.14,3.88-1.12,7.56v6.03l.31,6.03,1.33,7.46.1,8.58-.31,7.35-.51,7.25-2.25,5.51-2.35,6.84-1.12,7.86-1.43,3.68-2.76,2.96-3.27,5.31-3.17,2.96-7.15,4.6-5.72,5.92-5.31,8.07-3.47,5.41-2.45,7.56-5.82,8.17-2.45,5.62-2.66,7.97-2.66,8.17-2.86,6.23-3.27,2.55-3.17-2.04-3.57-5.21-4.7-4.29-3.37-8.37-1.23-10.72-.92-5.92-2.25-5.72-4.19-5.21-6.03-2.55-10.83-.41-3.47-2.04-3.06-8.07-1.23-13.17-3.27-8.78-2.66-5-4.29-7.66-3.57-10.01-2.35-5.72-.51-6.13,2.55-5.72-1.63-4.29-3.27-3.37-3.57-6.03-1.94-7.66-1.74-10.01-3.57-6.03-5.21-4.09-3.88-2.14-4.29-.92-5,.2-6.13,1.74-7.05,3.98-6.74,5.62-3.27,4.39-3.06,2.66-5.72.61-7.56-.1-7.46-.31-3.17.31-3.88,3.17-2.66,2.66-.82,5.11-1.84,4.9-7.05,8.48-5,4.9-12.15,7.15-8.99,8.78-7.25,10.49-6.94,9.22-5.11,8.37-3.88,5.31-1.02,3.57.04-.04ZM1090.98,1606.56h-1.33l-.92,1.02-2.14.82-1.63,2.14-2.86,5-2.55,3.68-3.68,4.39-3.88,2.86-1.74,4.19.51,5-1.74,5.82-3.37,3.68-3.57,3.68-5.92,4.29-5.82,5-4.39,3.88-1.33,3.57,1.74,3.57,5.31,2.04,6.54-1.33,7.46-1.84,2.86-2.76v-10.42l1.43-3.98,3.06-3.57,3.37-1.33,3.78.2,8.48,1.74,8.27-1.33,5.41-5,2.45-4.29-1.23-4.7-4.19-4.49-3.78-3.17-1.74-3.37-.71-6.54-.71-5.92-1.43-2.55v.02ZM1123.16,1668.34h-1.53l-1.74,1.12-2.76,1.74-2.14,3.88-.71,2.96-.92,7.66v17.46l1.74,2.55,1.12,9.8v22.26l.92,2.14,1.23-1.02.41-.92.41-1.94.92-4.49,2.25-5,3.68-5.82,3.22-5.11,4.34-6.74,4.6-7.66,1.12-4.7v-4.29l-1.74-1.84h-2.66l-6.74-.61-4.7-2.25-2.14-3.06-2.14-3.27v-3.06l1.74-5,2.55-3.68-.31-1.12h-.02Z" style={{ fill: mapFillFor("Aucahue") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Aucahue")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Aucahue")} />
                <path id="Zarbravo" d="M777.66,1801.01h-3.17l-2.86.61-2.76,1.84-.61,3.17.82,3.37,1.43,2.66.92,3.37.92,5.92-.61,4.49-3.06,4.9-2.45,2.76-.82,4.39-.41,3.17-.71,3.98-1.63,4.39-5.11,4.19-4.9,3.47-1.94,2.96-1.23,2.66.71,6.43,1.94,5.82,1.53,6.13,1.23,5.92.71,4.6,1.33,7.56-1.23,5.72-1.94,3.27-5.31,8.78-3.78,8.17-6.64,9.5-6.23,5.72-3.57,3.27-5.72,1.94-6.84.82h-5.62l-2.55-.82-1.94.82-2.55,3.17-3.06,5.82-1.33,2.14-.82,2.45-.51,2.66-.71,1.84-2.35,1.63h-3.68l-2.76.71-3.68,1.84-3.57,2.96-2.04,3.47-1.53,3.68-.51,3.78-.82,4.39-2.45,4.19-4.09,4.6-3.27,2.45-3.98,2.96-4.8,1.02-3.17.82-4.29,1.84-3.98,3.98-2.55,4.6-.61,3.98-.82,4.9-1.43,5.62-1.43,3.37-2.25,3.98-4.29,5.21-5,3.98-2.66,2.35-3.57,4.19-5.41,5.41-3.37,3.17-4.49,5.51-3.78,5.21-4.8,8.78-3.27,4.8-6.03,7.56-4.8,6.23-5.21,5.62-3.47,1.63-2.04,1.74-1.94,1.94s-.71-.1-3.06,1.23-1.33-.31-4.19.71l-2.86,1.02-.41,1.02v1.43l-1.43,2.04-2.86,2.55-3.06,2.45h-2.35l-1.53-.41-5.21,1.23-2.66.51-4.7,1.43h-2.55l-3.47-1.43-3.57-1.84-3.06-2.14-3.68-3.06-3.68-.41-.82,1.02-.41,2.76v4.39l.41,3.78-1.94,3.88-.61,4.39.51,3.78,3.17,4.6,1.84.92.61,2.14,1.23,2.14,1.63,4.19.82,5-.2,3.98-1.43,4.8-1.02,5.41-2.14,6.33-1.84,1.94-1.23,2.35-.61,2.25-1.33,1.63-2.14,3.06-1.53,3.27-3.57,2.66-2.96,3.37-4.19,2.04-4.29.71-5.21-.51-2.35.51-1.43,1.63-2.45,4.7-1.33,4.8-1.43,4.19-1.12,1.84-.51,3.57,1.63,1.43,1.12,1.12,4.29-.61,1.02-1.63,3.98-.41,1.84-1.12s1.23-2.25,3.78-1.94l2.55.31.82.71-.31,1.84-1.63,2.86-1.53.92-3.17,1.53-2.45.71h-3.98l-3.17,1.02h-2.86l-3.68.71-.82,1.33-1.33,1.53,2.66,1.33,4.09-.61h4.9l3.06.61h5l5.41-2.25,7.56-5,5.31-2.76,3.78-3.57,7.56-8.58,6.54-7.05,3.47-3.27,1.23-.31,3.17-1.74,2.04-1.94,1.74-3.37,3.88-3.98,3.47-2.86,4.8-5.11,1.74-3.06,2.86-2.55,6.64-3.98,2.86-3.06,5.21-4.7,6.84-6.54,4.7-2.04,2.86-1.84,3.17-3.17,6.94-4.19,2.86.2,1.43-2.14,1.84-1.43,2.35-1.84,2.35-1.63,7.25-2.86,3.98-.31,1.94-.1,10.62-2.86,5.21-1.74,9.91-2.76,5.92-1.84,7.56-5,5.21-3.27,7.35-5.21,6.94-6.03,6.54-6.94,4.49-5.51,5.92-3.68,5.72-2.66,4.39-1.23,5.51.71,4.49,2.04,3.78,1.43,2.66,1.53,4.9,1.02,4.19.61,5.41,1.33,5.21,2.86,7.05,4.7,5.51,6.13,4.8,4.09,2.55,1.43,2.14.31,3.57-.2,5.11-1.94,3.78-2.76,4.6-2.55,6.23-4.49,4.39-4.7,3.06-5.21,1.02-5.41-.61-6.33-2.66-4.49-2.25-2.96-.51-3.57v-3.47l2.14-3.68,2.86-3.88,2.45-3.17,2.35-3.17.71-4.19.41-5.21v-3.06l1.43-2.35,3.37-3.06,5.31-2.66,2.66-1.12,1.74-.71,3.47-.82,5.11-.2,8.37.1,4.9-1.02,6.23-2.35,4.6-3.78,4.6-4.19,4.9-4.8,2.86-4.6,2.55-3.27,8.17-6.33,7.46-7.35,5.41-3.88,4.7-5,2.86-5,5.11-5.21,3.98-3.37,7.56-6.33,8.89-7.86,5.92-5,4.29-5.21,2.76-4.9,3.57-6.23,5.62-4.6,6.94-6.23,5.41-5.41,4.9-5.11,5-5.41,3.78-5.41,1.33-3.47v-3.78l-2.96-2.86-7.46-.71-5.21-1.74-4.09-2.76-4.29-3.68-3.88-1.33-4.09-.61-4.9.92-4.6,3.68-5.21,4.19-6.84,5.82-5.62,3.47-5.21,2.14-2.25.82-2.25,2.14-2.25,4.6-1.12,3.17-3.37,3.88-2.45,2.35-3.88,2.96-3.68,2.35-7.35.92h-4.39l-6.43-3.27-3.27-5.41-2.35-8.48,1.23-6.54,3.98-6.33,5.92-5.62,5.51-4.9,8.17-6.33,4.8-3.47,5.92-3.98,6.84-3.98,5.92-2.45,5-2.86,4.39-2.76,2.96-2.25,1.84-3.68-3.68-.1-7.35,1.33-6.74,2.25-8.99,6.54-6.13,2.25-7.05,1.23-8.07.51h-6.74l-10.01-3.68-4.6-3.98-4.49-6.03-1.84-4.09-1.12-6.23-.41-7.25,1.33-5,.71-5.21,1.74-4.13v-5.77l-1.02-5.21-1.94-3.88-4.29-3.57-4.39-1.74-4.7-1.12-3.57-1.43-3.88-2.66-4.19-4.09-6.03-1.84-5.92.71-4.8,1.63-4.19,3.17-5.62,5.41-5.72,1.94-7.25-.61-2.66-2.55-2.04.1h.06Z" style={{ fill: mapFillFor("Zarbravo") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Zarbravo")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Zarbravo")} />
                <path id="Malvinas_e_Islas_del_Atlantico_Sur" d="M334.63,2299.08l-.71,1.84-.82.2-1.53-1.02c-1.53-1.02-2.35-.61-2.35-.61h-2.35l-.92.92.51,1.94,3.88,1.74,4.39,1.53,4.49.2h6.23l5.92.41,2.45,1.53,4.09.41,2.35,1.74-1.23,2.66-3.47,1.74-2.96.2h-2.86l-.71,2.04.41.82,3.88.51h2.66l3.47-.1.82.41-2.35.92-2.25,2.14-3.88.61c-3.88.61-3.88-.1-3.88-.1l-4.9.82-2.76,1.63-3.68.51-5.31.31-2.66,1.12-1.43.82h-2.86l-2.66-.1-1.43-.2-1.63-.41-1.23-.41-1.02.41.1.92,1.84,1.12,2.86.41,1.02,1.02-.51.82-3.88.1-4.19-.92-3.78.61-2.86,1.74-1.84,1.43h3.37l3.06-1.23,3.98-.1.1,1.74-2.86,1.43-3.57,1.63-3.17,1.23-2.86.31-3.37,1.33-1.74,1.43-3.88.31-2.55-.92-2.86-1.02-3.57-.61-3.88,1.53-3.06,1.12h-2.66l-3.27-1.33-2.04-.1-4.09.31-3.22.71-2.91-.82-2.55-2.14-3.17-1.02-4.29-1.12-2.96-1.63-2.66-2.86h-2.25l-1.84,1.84-.1,2.14,1.02,1.43,2.76,1.63,1.84.82,2.66.31,1.74,2.25,2.45.1,2.96,1.84,2.14,2.45,1.43,1.94h2.04l1.69-.71,1.69-1.23,2.45.51,1.84.61,3.27-.41,2.45,1.84,1.53,2.96-1.63,2.55-1.94.41-1.74,1.43.61,2.55,1.74,2.14.2,3.68-.51,2.14h-2.76l-1.02-1.12v-2.25l-1.33-1.23-1.12-1.84-1.33-1.12-1.53-.31-2.25-.82-1.53-1.63-1.23-.41-1.12,1.63-3.98.51-1.02,2.04-2.04,1.23-2.14,2.04-2.14.41-1.43.31-1.23-.92-.92-1.33-1.53.1-1.43-.82v-2.04l-.71-2.04-2.55-.31-3.27.31-2.45-1.53-2.25-.92-2.14-1.74-2.04-1.43-1.63.2-1.02,1.23-2.35.71-2.66-.1-1.12-.51-2.14-.71-1.23-.61-1.74.61-1.63,1.63.1,1.53,1.12,1.02,1.94-.82,3.68-.2h3.37l.41,2.55,1.43,1.94h3.88l1.12,1.74v1.63l1.53.41,1.23,1.53-1.63.92-2.35,1.84.51,1.53,2.86.41,2.55-.51,2.14.2-.41,1.74-2.45,1.23-1.12,1.23,1.53.82,2.35.51.41,2.14-1.23,1.53-2.04.92-1.63-.92-1.53-.51-1.53-.61-1.12-1.23-2.66.31-2.76.41-1.33,1.02-2.04-1.02-1.02-1.02-.1-2.66-1.33-1.63-3.47-.2-1.43-1.43h-2.14l-1.43-1.63h-1.33l-.51-1.23-1.63-1.02-1.43,1.53-.1,1.84-1.33.41-1.63-.92-2.04-1.02-1.33,1.74-.31,1.43,1.94,1.23.82,2.76v1.33l1.33.92,1.84,1.02,3.68,1.43,1.53,2.45-1.33,1.84-1.33.92,1.12,1.94,2.55,2.76-.31,1.74h-1.53l-2.55-1.12-2.25-1.43-.92-1.12-2.45-.82-3.06-.41-2.66-.51-.41-2.76-.71-1.53-2.25-1.84h-4.09l-1.23-1.12v-2.04l-.82-1.43h-2.66l-1.63-1.63-.71-2.04-1.74-1.33-2.45-1.02-2.25-1.23-1.84-1.74v-2.04l1.94-.61.71.31,2.86,2.35h2.45l.51-.61-.51-2.25v-1.43l1.53-.61,3.06-.51,1.33-.61-.61-1.74-1.74-1.53-1.74-1.74-.71-1.84.61-.61,2.14,1.12h3.37v-.61l-.92-1.33.2-1.23h1.53l2.45-.92-1.23-1.84h-3.37l-2.04-1.23v-2.66l2.25-1.12,1.74.51,1.43,1.53h6.43l.31-1.23-.92-1.33-1.53-1.12-1.53-1.94,1.33-.51h2.25v-.71l.41-1.74v-1.63l3.17-1.33h2.04l1.53-.71,2.35.71h1.84l.71-1.43.51-3.78,1.12-.51,2.25,1.23,1.84-.2,1.23-2.14.51-3.57,2.55-.71,1.12-1.43,3.06-1.43,1.63.31,1.84,1.12,2.04-1.12,1.74-2.55,5.11-.2,2.25-.2,1.94,1.53v2.25l1.33,1.02,1.33,1.94.2,1.23-.61,1.12-.61,2.66-.1,2.86.92,1.02,2.04-1.12s.92-.82,1.94-2.45-.1-1.74-.1-1.74l-1.43-1.12-.41-1.02.31-2.96-.2-1.33-.2-1.12h-1.74l-.92-.71.31-.92.31-.61,1.02-1.84,2.35-1.94.2-.72-1.53-1.12-1.12-.2-2.35-.51-3.57-1.23-3.57-1.94-3.27-1.23-2.55-1.74v-1.12l2.45-1.84,1.74-1.63,1.02-1.12.51-2.45.61-.92,1.23.31,1.53,3.37,1.63,1.94,1.74,2.66,1.23,1.33,1.02-1.53-.1-1.74-.92-1.43-1.43-2.04.41-1.63,1.02-.2h2.25l1.02-.92-.71-1.12-1.94-1.02-2.04-.61-2.35-.61-2.96.1-1.74-.51v-1.12l.61-1.23v-1.02l1.84-2.45,2.04-.71,2.04,1.12,2.25.61,1.94-.61.92-1.43,2.14-2.04,2.35-.61,4.49.31,3.98-.1,1.23-1.12v-1.53l-1.63-1.84-2.14-3.47-2.55-2.76-2.25-3.37v-1.74h1.63l3.78,2.86,4.9,1.33,5.41,2.35,3.78,1.84,3.37,1.12,6.64.61,2.86-.41,1.43-1.43,1.63-1.33,7.15-.41h5.82l3.27,1.02,4.09,1.43,3.06,2.86,3.06,3.06,1.12,3.27-1.33,2.04-2.35.92-2.96,1.33-4.29.31-1.63-.41-1.74-1.94-1.84-2.96-2.04-.92-1.53.71-2.14,1.53v2.14l2.35,1.12.1,2.14-1.43,3.47.41,1.84,1.84.1,1.74-1.84,3.57-1.53,1.43-.2,1.12,1.74v1.23l-.61,1.94-.51,3.47,2.04.82.92-1.43s1.02-1.94,1.94-1.33-.2-.71.82,1.74,1.63,1.74,1.63,1.74h1.74l1.02-.82,2.25-.1h1.84l1.84,1.94v3.57l1.02,2.35,1.33,2.45,1.94,1.23s.82.1,1.02-1.63-1.12-2.04-1.12-2.04v-2.55h1.84l.71-1.12v-1.53l-1.33-1.33-1.43-1.23,1.43-1.33.2-1.63-1.23-1.23-1.63.41-2.35.51-1.74-1.33v-2.04l-.61-1.43-1.74.82-1.43,1.12-1.94.41-.82-1.12v-1.74l2.35-2.6,2.96-2.71,3.78-2.96,4.8-1.43,5.31.2,2.96-1.12,3.37-.61,5,.51,3.47-.51,3.57-.31,5.41-.92,2.14,1.23,2.25.82.82,3.17.41,1.74,1.74,2.86,3.06,2.45,3.78,2.25v3.27l-1.23,1.94h-9.6l-2.55-.71-4.09-1.12-2.45-.61-2.04-1.63-2.14-1.53-.92,3.37v-.16ZM294.29,2354.03l.31-1.12-1.12-.61h-2.86l-2.45,1.12-2.55,1.53-.61,2.14,1.84,2.45,2.45,1.33,2.66,1.63,1.84,1.23,1.43-1.02-.61-2.14c-.61-2.14-.92-2.25-.92-2.25l-.51-2.96,1.12-1.33h-.02ZM256.7,2369.04l-1.94.82-1.12,1.33-1.12,2.25-1.12,2.86-1.43.71-2.35.61h-1.63l-1.94,2.25,1.53,1.12h1.53l4.19-2.14c4.19-2.14,3.06-.92,3.06-.92l2.04-2.04.82-.82v-5.21l-.51-.82h-.01ZM228.01,2404.07l2.25-.51,2.35-.61v-1.74l-1.02-1.02h-6.84l-.51,1.02-.71.92v.82l1.23,1.12h3.27-.02ZM163.36,2374.25v5.82l-2.04,1.74.51,2.14,1.53,1.53,2.04-1.94,3.27-2.14,1.12-1.53.51-2.25-1.02-3.37-1.02-1.63-1.94-.71-3.17-1.12-1.84-1.74h-1.43l-1.02.92.51,1.12.92,1.12,3.06,2.04h.01ZM166.32,2387.73l-.51-.82-2.14,1.33-1.94,1.23-2.86,1.74-.71,3.17,1.23,1.63,2.04.41h1.84l1.33.82h5.72l3.17-3.47v-.92l-2.04-.41c-2.04-.41-1.84,1.12-1.84,1.12l-2.55.2-1.58.92h-.87v-2.76l1.74-2.86v-1.33h-.03ZM167.14,2345.04l-.82,1.53.41,1.74.41,1.12,2.25.51.92-1.02v-2.76l-1.99-1.63-1.17.51h0ZM176.74,2331.25l3.17-1.53h1.43l1.94-1.94.82-2.04-1.43-.92-1.63,1.02h-2.35l-1.94,1.53-1.43,1.33-.71,2.55h2.14,0ZM178.17,2319.41l2.35-2.35.71-3.17,2.35-1.94,2.66-1.43,2.86-1.33,1.63-1.53,1.43.51,1.63,1.23,2.86-1.23,1.74-2.04,1.12-2.96s-.92-1.12.82-3.98l1.74-2.86,2.76-.51,2.66-1.53,2.96-1.94.41-2.25-.82-1.33.82-2.76,1.63-.92-.92-2.55-4.49-1.12-4.39-.92-2.55-2.35-2.55-1.53-2.25,1.53-1.63,2.35-.31,2.86.61,1.33,2.55.61,1.33,1.84-2.55,3.06-3.88,1.33-2.76.51-1.63.92-2.35-.41-2.45-1.74.82-1.33,1.63-1.12,1.74-1.43,1.53-2.45-.71-1.12-2.55,1.02-3.47,2.66s-.82,0-5,.82l-4.19.82-3.47.92-6.33-.1-2.66-1.33,1.23-.92.41-1.33-3.06-.82-3.78.2-3.06-.41-1.33-2.66-2.25-.71-2.45.92-3.78,2.14-2.45.71-.71-2.14-1.53-1.53-1.53.92-2.35,3.06-2.45,1.33v1.63l2.86,1.23,2.14-.31,1.63.92.51,1.23-.71,1.43h-3.37l-2.55,1.23-3.57.82-2.45.1-3.57-1.02-5.11-.61-4.39-.71-3.88-.31-2.35-1.33-2.55-1.94-3.47-2.25-4.49-3.57-3.47-.31-3.06-.82-2.45-.31-2.14-1.43-3.88-1.23-4.19-.31-.71,1.12v3.27l1.53,2.25,2.66.92,3.88,1.33,1.74,1.12,2.96-.82,3.27.71,3.06,1.12,3.27,1.43.92,2.66-2.45.1-3.57-.61-1.02-.82-1.74-.2-1.33,1.02-.82,1.94.71,1.84,2.04,1.84,4.39.31,2.14,1.53,1.74.92,2.14,1.12,1.63,1.74h2.25l2.25.31.92,1.53,2.55,1.23,2.35.71,2.66,1.12,1.53,1.63,2.04,1.12,2.35,1.84,1.53.2,1.94.2,3.06.41,1.23,1.63-.61,1.23-3.88.1-2.86-2.14-2.66-1.12-1.74-.82-1.53-.92-1.53.31-1.43,1.33-1.63,1.33-2.04.2h-2.45l-1.12-1.33-2.86-.31-1.53,1.23-2.86.31-2.86,1.94h-1.74l-2.35.71-2.55.51h-3.17l-2.14-1.84-2.76-1.53-2.66-.61-2.25-.61-2.25,2.25v3.27l1.53,1.33,2.04,1.12,2.96,2.04.82,1.43.61,1.79,1.53,1.69,2.14.71,1.53-2.4,1.74-1.48,1.94-1.74,2.86.92,2.55-.92s1.33-.41,2.45,0l1.12.41,2.14-.41,1.43-1.63.2-2.14.92-1.53,1.74.71,1.43.82.82.31h1.63l1.84-1.53,2.04-.51,2.96-.41,2.96.41,1.02,1.94-.41,4.19-2.86,2.6h-1.84l-2.66-1.28-1.63-1.94-2.45-.41-.92,1.74-1.02,3.17.2,1.12.92,1.33-.51,1.43s-.92-1.23-1.74,1.23l-.82,2.45h-.92l-.82-.92-1.74-2.04.41-1.23.41-.61-.2-.82-1.94-1.53-1.53-.71-2.14-.97-1.33-.77-1.12,1.23-.71,1.84.61,1.53.41,2.14-.61,1.23-.82,2.35-.31,2.45-2.04,2.04-1.43,1.74-2.14.71h-5.82l-1.63-1.33-.71.2-1.23,1.12.71,1.02,1.53.51,3.47.71h2.45l3.78-1.33,2.86-1.63,2.96-.51,1.74.41-.2,2.35-1.63,1.94-4.29,1.33-3.68.61-1.33,2.35h-2.25l-2.04-1.23-3.37-1.12-4.6.61-1.53.41-2.86.41-1.12-.92-1.94-1.84-2.66-.2-1.94-.71-3.06.31-3.57.41-2.86,1.12-2.14,1.12-1.43.82v.82l1.02,1.23h2.45l1.94-1.43,2.45-.31,2.55,1.23,2.45.51v1.94l-.82,1.23-5.51.71h-1.94l-.71,2.25-1.12.71-1.43-1.02-.41-1.53-2.76-.51-5-.61s.71.2-1.12-1.02l-1.84-1.23h-1.53l-1.74,1.23v2.45l1.12,2.25h3.37l3.06,1.84,2.45,2.25,2.55.92,2.25,1.33,3.47,1.94,4.29,2.96,3.57,1.53h3.17l-.41-1.74-3.06-3.47-2.96-.92-.61-1.02,1.94-.92,2.55,1.02,2.35.51,2.25-.92,1.74.1.71,1.12-1.84,1.43.51,1.33,2.14,1.74,1.23,1.74.82,2.35-.1,2.45,2.45,2.55,3.57.51,3.78-1.63,3.27-2.09,2.35-1.17.2-1.43.2-2.04-1.84-2.04-1.84-2.25.31-1.74,1.74.1,2.45,2.96,2.45,1.94,1.63.41,1.84-1.02v-1.33l2.04.2,1.74,1.43,2.04.51,2.66-2.04,2.66-1.43,2.66-1.43,2.45-2.25.82-2.66v-3.98l-.92-1.23-.61-2.25,1.12-1.63,2.66-.92,1.23-.92,1.74-1.12.41,1.23-.2,1.53,1.02.41,3.17.41,5.41-.61,4.6-.2.82-2.25-1.63-2.14.82-2.25,2.35.51,2.14,2.04,1.94.2.82,2.04,2.35.71,3.68-1.63,4.9-2.04,2.66-2.35,2.25-3.88,3.78-3.27,4.49-4.8,4.39-3.88,3.37-3.78,3.47-1.12,1.33-1.02,1.94-2.35,1.12-2.04-.08-.02ZM51.33,2331.76l1.63-1.33.82-1.63v-2.55l-1.12-.61h-2.14l-2.55,1.84v1.33l.61,1.33v1.12l-.82,1.43-1.53.92-2.45,2.35-2.76,1.74-3.37.87-2.66-1.07,1.63-2.45,2.66-1.33,2.35-1.23,2.76-.82v-1.63l-.71-1.23-2.25-.71h-3.27l-2.04,1.63-1.94,1.43-2.25,1.84h-4.09l-2.35.51-.92,1.74.82,1.53,1.84,1.63v2.66l1.02,1.07,2.04,1.48,2.55.71,1.74,1.84,1.53.92.82,1.94h6.23l1.84-1.74h2.76l2.76-.61,1.23-1.33v-1.94l-1.53-1.23-2.45-.71,1.02-1.43,1.43-2.14.51-2.66.61-3.47h-.01ZM13.84,2318.79l2.04.61,1.53,1.23h1.53v-1.33l-.82-1.63-1.74-1.23h-5.31l-2.04.71-2.66,2.35v3.06l1.23,1.74,2.76.51,1.33-2.14v-3.17l2.14-.71h0ZM17.42,2327.58h-.71l-1.23,2.25-1.43,2.45-2.45.51-1.74-.1-1.74-.41-1.23,1.23,1.33,1.28,2.45,1.38,1.33,1.17,2.66.46,2.76-.46,1.53-2.3-.51-3.27-1.02-4.19h0ZM81.04,2270.79l2.35.92,2.86,1.63h2.25v-1.28l-2.25-3.42-2.76-2.04-3.37-.71-1.33,1.63,2.25,3.27h0ZM110.15,2271.1l3.47,2.25,3.68,2.14,2.76,1.12h2.25l1.63.61.82,1.74-.82,1.63h-2.96l-1.53-1.43-1.99-.92-2.5-.1-2.76.82-2.04,1.63-.71,1.53,1.43,2.25,3.37.82,4.49-.61h3.57l2.45,1.23,3.37-1.53,2.66-2.96,1.63-1.94v-3.57l-1.74-2.45-2.76-.61-3.98.61h-3.01l-3.01-.82-3.06-1.43-1.33-1.48-2.04-1.58-1.63-.51-1.94,1.53v1.63l2.25.41h-.02ZM136.19,2273.35l1.12,1.43,1.12,1.23,2.55,1.23,2.96,1.74,2.96-.41,1.23-2.86-.51-1.53-2.25-1.63-1.74-2.35h-2.76l-1.74,2.14-2.25.1-.71.92h.02ZM157.23,2279.58h4.39l1.94.82,1.23.51,1.53-.66,1.63-.66h2.35l.61-1.02v-1.12l-1.84-.77-2.14-1.17h-2.86l-2.04,1.12-2.76.05-1.12.97-.92,1.94h0ZM159.07,2270.18l3.06.82h2.76l1.43,1.94h9.4l2.66.41,1.23,2.14,2.76,2.04h8.48l1.84-.92.92-2.04-1.53-2.76-1.94-2.2-2.25-.97-2.96.51-1.33,2.14-2.55-.1-1.02-2.55-1.53-1.12h-2.76l-1.53,1.23-5.31.1-2.55-1.74-3.88-1.23h-2.14l-3.06,1.63,1.84,2.66h-.04ZM925.95,2177.45l2.86,2.04,1.74.92,5.11,1.12,3.37-1.12s.71-1.43,2.66-.92l1.94.51v1.53l-1.74,1.94-1.23,1.94,2.14,2.35h2.96l1.33-2.04,2.25-.61,4.09-.1s2.25-1.74,2.25.2-.61,3.47-.61,3.47l-1.74,2.04.51,1.43,2.76.61,3.68-1.53,2.14,1.53,1.33,1.02,1.43,1.94,2.66,1.12,1.74-.51,1.43-.2,2.04,2.96h1.74l1.33,1.12,1.02,2.55,1.43,1.33,3.27.82h3.37l1.53,1.33v1.33l1.84,2.45v1.43l1.74.92,1.53,1.43,1.33,3.06.51,2.35,2.25,2.45,1.84,1.23,2.14.61.51,1.53,2.04,2.25,2.25-.92v-2.25l-1.33-2.45.51-.92.82-.31,1.02,1.02,1.23,1.02,2.45-.92,1.53-1.33v-1.74l-2.04-1.02-1.94-3.78-.31-2.76-1.02-1.94-1.63-1.02v-2.76l-.82-2.86-2.45-.82-1.94-2.35-.82-3.88-1.53-1.63-1.12-2.55-1.63-.51-1.33.82-1.94.1-2.04-.61-1.02-.51-1.33.1-1.12,1.12-1.94.71-.61-.82.31-1.33.92-1.02,2.04-1.12-.1-1.53-1.43-1.12-1.23.31-2.35.1-.71-2.14-1.12-1.33-1.84-.1h-1.33l-1.33-1.02-2.25-.61-1.74.92-1.74-.41-1.12-1.23-1.33.61-.82.92-1.84.51-1.23-1.43-2.35-.82h-2.55l-2.35.1-1.94-.51-2.14-.82-.82-1.02-2.04-.71h-2.04l-1.43.51-1.33-.51-3.06-.51-2.55.82-1.43.92h-2.25l-3.06-.71-1.23-.2-1.12-.82-.92-1.43h-2.45l-.61,1.94,1.53.71-.04.02ZM965.78,2207.37h1.89l.97-1.12v-1.63l-1.43-1.53h-2.04l-.92.92.51,1.23,1.02,2.14h0ZM1051.46,2269.26h1.63l1.63-.51.61-1.23-.92-1.53h-1.84l-1.12.82-.82,1.74.82.71h.01ZM1058.1,2265.99l1.84.41,1.12-.41,1.12-1.43-.92-1.53h-1.74l-1.84,1.53.41,1.43h.01ZM1057.69,2270.18v1.02l1.84,1.84,1.23.61,2.14-.82-.71-2.04-1.33-1.02-3.17.41ZM1287.89,2307.16l1.02,1.31h1.74l1.53-1.31-1.33-1.75-1.74-.82-1.23,2.57h0ZM1285.44,2321.14v3.27l2.45.82.92-.71v-3.37l-1.69-.82-1.69.82h0ZM1300.45,2330.03l-.82,1.33v2.45l1.43.71h1.84l1.23-1.63v-1.84l-1.23-1.02h-2.45ZM1306.88,2337.28l-1.02,1.12-.41.61v1.94l1.94,1.33h2.14l1.23-1.63v-2.55l-1.33-1.74-1.33-.82-1.12.71s-.92-.82-.1,1.02h0ZM1312.09,2343.92l-.51,2.25.26,1.12h1.58l.61-.61v-1.53l-1.23-1.23h-.71ZM1300.35,2348.72l-.71,1.33.71.82h2.04v-1.63l-2.04-.51h0ZM1319.44,2395.08l-1.33,1.23-1.02,1.94,1.84,2.96,2.35.61,1.94-2.04v-3.88l-2.04-1.53-1.74.71h0ZM1316.38,2437.06v1.53l1.74,1.33,1.84,1.23,1.53.82,1.63-.82h1.12l.41-1.33c.41-1.33.92-2.35.92-2.35v-1.63l-1.12-2.04-1.53-1.63h-3.88l-1.23,1.94-1.43,1.33v1.63h0ZM1308.41,2469.74l-1.02,1.02v1.63l.51,2.14,1.94.92h1.84l1.33-1.74,1.53-1.12v-1.33l-1.02-1.53-.71-2.35h-1.84l-1.63.92-.92,1.43h0ZM1282.88,2495.88v3.78l1.53,1.43h1.84l1.23-.92,1.53-1.23,1.53-1.23v-1.28l-1.43-1.28-1.33,1.12-1.12,1.43h-.51l-1.74-.82v-1.12l-1.53.1v.02ZM1704.47,2180.72l2.35-2.66,1.84-1.33,2.76-.41,2.45-.82,1.53-2.04,1.74-3.57,1.94-2.45,1.33-2.04,2.86-1.33,2.04-1.23,2.25-2.76,2.86-2.76,1.74-3.17v-3.27l-1.02-4.09-1.33-4.29-.71-3.78-.41-3.47-2.04-2.55-1.33-3.37-2.66-2.96-1.53-3.47-4.19-4.19-3.27-2.04-2.25-1.74-.82-1.84-2.04-1.02-3.37-1.43-1.53-1.63-1.84-2.55-2.04-1.02h-3.88l-3.98.51-2.04-.51-2.76-.51-2.66,1.02-1.33,1.23-2.14-.1-3.47-.92-1.94.71-1.33.1-2.66-1.23-2.04.51-2.25-.31-2.55-.61-1.53.71-1.33,1.23-1.43,1.84v1.12l-.92,1.53-.92,1.33.51,1.94-.51,2.25-1.84,2.04-3.27,2.45-2.04,1.12-2.55.41-.92,1.02-1.12,2.45-1.02,2.66v2.14l-1.12,1.94-2.25.71-.51,1.53v5.41l.61,2.76-.61,2.76-1.23,1.43-1.74,1.12-.51,1.94-.51,2.04-1.33,1.84,1.63,1.94,1.12,1.43.92,2.45,2.35,4.7,1.53,2.76,3.37,5s1.74,2.35,2.86,3.68l1.12,1.33.51,1.23,1.02,2.86.71,1.84.71,1.12h1.53l.31,1.74.71,1.23h1.12l.61,1.33.82,1.94,1.33,1.63,1.53.82h.92l.2-1.84,2.35-1.74,4.09,1.02,1.53,1.43h2.25l2.76,2.55,2.86,2.35,2.45,2.55,2.5.51h3.42l2.04-1.63,3.06-.31,2.55-1.23,1.33-1.53-.92-2.96-.1-2.04,2.14-2.25,2.76-1.12,2.35-1.53,1.43-2.76v-2.86l.03.03ZM1384.81,2312.87l-.92,1.53.1,2.66-.71,3.06v3.88l1.53,1.84v4.9l.92,1.02,1.33.61.82,1.94.71,1.02,1.02-.31,2.25-.71.92-.41,1.33.71h1.12l1.33.31.41,2.96.1,2.14,1.33,1.02.92-1.23.31-2.14.31-1.23,2.45-2.04,2.14-1.53,4.9-2.04,2.55-1.43,1.94-.51,1.84-1.23,3.98-2.66,5.11-1.74,2.35-2.76v-2.76l-.82-1.84-2.25-.92-1.12-2.34-1.63-1.85-1.63.2-2.86-.2-2.35-.51-1.53-.82-.61-1.43-1.74-.91-2.25-.83-1.33-.82-2.45-1.84-1.84-1.12-2.76-.61-2.35,1.12-1.63,1.84-1.63,2.26-1.12,1.83h-1.43l-2.55,2.14c-2.55,2.14-2.25,1.43-2.25,1.43h-1.33l-.92.31v.04ZM1535.34,2410.1l.92,1.12.82.92v.82h2.04l.82-.51.61-.92-1.94-1.43h-1.43l-.82-1.23h-1.43l.41,1.23h0ZM1542.59,2419.59l1.33.71,1.43-.36,1.02-.36.41-1.23-.92-.71-1.17-.51h-2.09l-.41,1.58.41.87h-.01ZM1538.61,2426.54l-.87.2-1.28.51-1.12-.51-.41.71-1.33,2.25,1.33,2.04.41,1.43-.41,1.12v1.74l.82,1.74h1.43l1.84-1.02,2.04-1.23,1.84-.31.92,1.74.66.82,1.02-.41h1.28l1.23-.82,1.02-.92.71-1.53.71-.82v-.71l-.82-.92.82-1.33v-.82l-.82-.51v-2.35l-1.02-1.63-1.02-2.14h-1.53l-1.58,1.23-1.38,1.63-1.33,1.43h-1.23l-1.94-.61h0ZM1775.24,2442.27h3.47l1.02,1.33v1.94l1.33.41,2.25-.61,1.94-.31,1.84-.51,2.14.71,2.25,1.53,2.25,1.84,1.84,1.12h3.17l3.57,1.23h2.96l2.76,2.66,2.04,3.06,1.23,4.29v4.9l.92.51h1.74l2.25,1.43,1.12,2.04,2.86,1.23h5.72l1.53,2.86,1.74.82,1.94.92,1.12,1.33.61,2.14,1.02.82,1.53,1.43v1.84l-1.02,1.43-.71,1.33.71.61h2.14l1.12,1.33.41.82h1.74l.61-1.63,2.55.71,1.84.92h1.23l2.35.61,2.25-.51h2.04l1.23.51,1.43,2.04,1.33.71h.92l1.02-1.02v-1.33l2.04-1.84,1.43-2.04,2.04-2.14v-3.37l1.43-2.35v-2.76l1.12-1.23,1.43-2.25v-10.11l-2.55-2.25-3.37-1.84-2.55-1.74-3.17-1.84-1.43-2.35-.61-2.66-.31-1.33-.41-1.43-2.35-2.35-1.43-1.63v-2.55l-.82-2.14-.61-1.94.31-2.35-.41-.92-1.94-1.12-1.63-2.04-2.86-4.19-1.43-2.76-.51-2.45-.71-2.25-1.74-2.35-.1-1.74-.82-1.33-1.63-1.74-2.04-.71-2.86-.71h-1.63l-1.23,1.33-1.43.71-1.12-.51h-1.33l-1.69.1-2.09-.61-1.74-1.02-1.63-1.74h-.92l-1.43.51-1.12,1.94-1.84.41-3.17.1-2.96-.2-1.53-.51-1.74.2-2.14,1.33-2.45.31-1.74-1.02-1.43-1.33-.92-.1-1.53,1.33h-1.84l-1.23,1.23-1.94,1.43-1.63,1.12-.1,2.45-.1,3.06v4.7l-1.33,1.23-.82,1.84-.61,1.74-1.94,1.53-1.02,1.63.1,1.84-2.14,1.84-1.43,1.63-.92,1.43-1.02,1.02v1.12l.61,1.33,1.33-.1h-.02Z" style={{ fill: mapFillFor("Malvinas_e_Islas_del_Atlantico_Sur") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Malvinas_e_Islas_del_Atlantico_Sur")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Malvinas_e_Islas_del_Atlantico_Sur")} />
                <path id="Reunion" d="M447.55,508.85l2.04-.82,1.16-.82,2.21-1.53.71-2.76.71-1.43,1.23-.92h2.18l1.29-.71h3.88l1.63-1.12h3.47l1.94.41,2.25.41,2.76-.2h2.96l1.74.71.82,3.73v2.5l-.61,2.55.1,1.84,2.04,2.35v4.8l-.66,2.25.66,1.74v7.56l-.78,3.41-1.74-1.02-4.12-1.47-6.43-.1-5.51.2-2.55-1.63-1.91-2.1-3.91.37-3.47.41-1.43-2.25-2.93-4.68-.95-3.68-.82-3.07,2.04-4.9v-.03ZM462.7,498.16l1.09-.41.54-.82v-.51l-.54-.61-.27-.61-.82.41v1.07l-.51.87.51.61ZM464.33,494.18l.61,1.02.51.51h.51l.61.51h1.33l-.41-1.02v-1.02l-1.38-.61h-1.28l-.51.61h.01ZM462.18,493.57l-1.15-.51-.79.82-1.33,1.33.51,1.48h1.02v-.46l1.12-1.02v-1.02l.61-.61h.01Z" style={{ fill: mapFillFor("Reunion") }} className="transition-colors duration-150 cursor-pointer" strokeWidth="0.8" stroke="rgba(255,255,255,0.25)" onMouseEnter={()=>setMapHovered("Reunion")} onMouseLeave={()=>setMapHovered(null)} onClick={()=>handleMapClick("Reunion")} />
                <rect x="1376.64" y="2099.75" width="495" height="409" fill="none" stroke="#000000" strokeWidth="1"/>
                <rect x="1762.64" y="2388.75" width="109" height="120" fill="none" stroke="#000000" strokeWidth="1"/>
                <rect x="916.64" y="2100.09" width="422" height="409" fill="none" stroke="#000000" strokeWidth="1"/>
              </svg>
            </div>
          </div>

          {/* Panel tabla */}
          <div className="flex-1 min-w-0 space-y-3" ref={tableRef}>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Buscar circunscripción o partido..."
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>

            {(bloqueFilter || mapSelected) && (
              <div className="flex items-center flex-wrap gap-3 text-xs text-muted-foreground">
                {bloqueFilter && (
                  <span className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: BLOQUE_MAP_COLORS[bloqueFilter] }} />
                    Filtrando por <span className="font-semibold text-foreground">{bloqueFilter}</span>
                    <button onClick={() => setBloqueFilter(null)} className="underline hover:text-foreground">✕</button>
                  </span>
                )}
                {mapSelected && (
                  <span className="flex items-center gap-1.5">
                    📍 <span className="font-semibold text-foreground">{mapSelected}</span>
                    <button onClick={() => setMapSelected(null)} className="underline hover:text-foreground">✕</button>
                  </span>
                )}
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">
                      <button onClick={() => toggleSort("name")} className="flex items-center gap-1 hover:text-foreground">
                        Circunscripción <ArrowUpDown className="h-3 w-3 opacity-50" />
                      </button>
                    </th>
                    <th className="text-right px-3 py-2.5 text-xs font-medium text-muted-foreground">
                      <button onClick={() => toggleSort("total")} className="flex items-center gap-1 justify-end hover:text-foreground ml-auto">
                        Total <ArrowUpDown className="h-3 w-3 opacity-50" />
                      </button>
                    </th>
                    <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">
                      Distribución <span className="opacity-60 font-normal">(pasa el cursor sobre cada partido)</span>
                    </th>
                    <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">Bloques</th>
                  </tr>
                </thead>
                <tbody>
                  {mapSelected ? (
                    (() => { const r = rawData.find(row => row.name===mapSelected); return r ? <RowItem r={r} /> : null; })()
                  ) : grouped ? (
                    circTypes.filter(t => grouped[t]).map(type => (
                      <Fragment key={type}>
                        <tr className="bg-muted/30">
                          <td colSpan={4} className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">{typeLabel[type]}</td>
                        </tr>
                        {grouped[type].map(r => <RowItem key={r.name} r={r} />)}
                      </Fragment>
                    ))
                  ) : (
                    circRows.map(r => <RowItem key={r.name} r={r} />)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}