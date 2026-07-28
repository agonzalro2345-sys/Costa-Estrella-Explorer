import { useState, useCallback } from "react";
import { PARTIES, CONGRESS_SEN, CONGRESS_CAM, PARTY_COLORS, MESA_SEN, MESA_CAM } from "@/data/costaEstrella";
import { PartyTooltip, MemberSeatCard } from "@/components/PartyTooltip";
import congresoBanner from "@assets/Costa_Estrella_(4)_1778385007802.png";

type Tab = "sen" | "cam";

interface SvgHover {
  id: string;
  sigla: string;
  memberName: string;
  memberCirc: string;
  memberPeriodo: string;
  x: number;
  y: number;
}

interface MesaHover {
  cargo: string;
  name: string;
  party: string;
  x: number;
  y: number;
}

const CIRCLE_R = 6.5;
const SPACING = 14;
const CX = 250;
const CY = 255;
const R0 = 60;
const DR = 26;

// Primero calcula cuántas filas y cuántos escaños por fila
function hemiRows(n: number) {
  const rows: { r: number; count: number }[] = [];
  let remaining = n, rowIdx = 0;
  while (remaining > 0) {
    const r = R0 + rowIdx * DR;
    const maxInRow = Math.floor(Math.PI * r / SPACING);
    const inRow = Math.min(maxInRow, remaining);
    rows.push({ r, count: inRow });
    remaining -= inRow;
    rowIdx++;
  }
  return rows;
}

// Genera posiciones igual que antes
function hemiLayout(n: number) {
  const rows = hemiRows(n);
  const positions: { x: number; y: number }[] = [];
  rows.forEach(row => {
    const step = Math.PI / (row.count + 1);
    for (let i = 0; i < row.count; i++) {
      const angle = Math.PI - step * (i + 1);
      positions.push({ x: CX + row.r * Math.cos(angle), y: CY - row.r * Math.sin(angle) });
    }
  });
  return positions;
}

function getOrderedCoordinates(totalSeats: number) {
  const rows = hemiRows(totalSeats);
  const coords: { x: number; y: number; angle: number }[] = [];

  rows.forEach((row) => {
    const step = Math.PI / (row.count + 1);
    for (let i = 0; i < row.count; i++) {
      const angle = Math.PI - step * (i + 1);
      coords.push({
        x: CX + row.r * Math.cos(angle),
        y: CY - row.r * Math.sin(angle),
        angle,
      });
    }
  });

  return coords.sort((a, b) => b.angle - a.angle);
}

// Nueva buildSeats: distribuye proporcionalmente por fila, orden ideológico en cada fila
function buildSeats(tab: Tab) {
  const mesa = tab === "sen" ? MESA_SEN : MESA_CAM;
  const mesaNames = mesa.map(m => m.name);
  const members = tab === "sen" ? CONGRESS_SEN : CONGRESS_CAM;

  const flatSeatsList = [...PARTIES]
    .sort((a, b) => a.order - b.order)
    .flatMap(p => {
      const n = tab === "sen" ? p.sen : p.cam;
      const mesaLegislators = mesa.filter(m => m.isLegislator && m.party === p.sigla);
      const adjustedN = n - mesaLegislators.length;

      const regularMembers = members.filter(
        m => m.party === p.sigla && !mesaNames.includes(m.name)
      );
      const mesaMembersOfParty = mesaLegislators.map(m => ({
        name: m.name,
        circ: "Mesa Directiva",
        periodo: "",
        party: m.party,
      }));
      const allMembers = [...regularMembers, ...mesaMembersOfParty];

      return Array.from({ length: adjustedN }, (_, i) => ({
        id: `${p.sigla}-${i}`,
        color: p.color,
        sigla: p.sigla,
        bloque: p.bloque,
        memberName: allMembers[i]?.name ?? `[${p.sigla} ${i + 1}]`,
        memberCirc: allMembers[i]?.circ ?? "",
        memberPeriodo: allMembers[i]?.periodo ?? "",
        x: 0,
        y: 0,
      }));
    });

  const coords = getOrderedCoordinates(flatSeatsList.length);

  return flatSeatsList.map((seat, i) => ({
    ...seat,
    id: `seat-${i}`,
    x: coords[i]?.x ?? 0,
    y: coords[i]?.y ?? 0,
  }));
}

function bezierPt(t: number, p0x: number, p0y: number, p1x: number, p1y: number, p2x: number, p2y: number) {
  const u = 1 - t;
  return {
    x: u * u * p0x + 2 * u * t * p1x + t * t * p2x,
    y: u * u * p0y + 2 * u * t * p1y + t * t * p2y,
  };
}

function mesaPositions(n: number) {
  const p0 = { x: CX - 100, y: CY + 50 };
  const p1 = { x: CX, y: CY - 32 };
  const p2 = { x: CX + 100, y: CY + 50 };
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1);
    return bezierPt(t, p0.x, p0.y, p1.x, p1.y, p2.x, p2.y);
  });
}

const MESA_R = 7;

export default function Hemiciclo() {
  const [tab, setTab] = useState<Tab>("sen");
  const [svgHover, setSvgHover] = useState<SvgHover | null>(null);
  const [mesaHover, setMesaHover] = useState<MesaHover | null>(null);
  const [activeFilter, setActiveFilter] = useState<{ type: "party" | "bloque"; value: string } | null>(null);
  const [simMode, setSimMode] = useState(false);
  const [votes, setVotes] = useState<Record<string, "favor" | "contra" | "abstencion" | null>>({});
  const [majority, setMajority] = useState<"simple" | "absoluta" | "dos_tercios" | "tres_quintos">("simple");
  const [presidentialTieBreak, setPresidentialTieBreak] = useState<"favor" | "contra">("favor");
  const [votoFinalizado, setVotoFinalizado] = useState(false);

  const seats = buildSeats(tab);
  const mesa = tab === "sen" ? MESA_SEN : MESA_CAM;
  const mesaPos = mesaPositions(mesa.length);

  const total = tab === "sen" ? 100 : 255;
  const gov = PARTIES.filter(p => p.bloque === "Gobierno").reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);
  const ind = PARTIES.filter(p => p.bloque === "Independientes").reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);
  const opo = PARTIES.filter(p => p.bloque === "Oposición").reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);
  const isFiltered = (seat: typeof seats[number]) => {
    if (simMode) return false;
    if (!activeFilter) return false;
    if (activeFilter.type === "party") return seat.sigla !== activeFilter.value;
    if (activeFilter.type === "bloque") return seat.bloque !== activeFilter.value;
    return false;
  };
  const currentParties = [...PARTIES]
    .sort((a, b) => a.order - b.order)
    .filter(p => (tab === "sen" ? p.sen : p.cam) > 0);

  const totalIntegrantes = total;
  const favor = currentParties.reduce((s, p) => votes[p.sigla] === "favor" ? s + (tab === "sen" ? p.sen : p.cam) : s, 0);
  const contra = currentParties.reduce((s, p) => votes[p.sigla] === "contra" ? s + (tab === "sen" ? p.sen : p.cam) : s, 0);
  const abstencion = currentParties.reduce((s, p) => votes[p.sigla] === "abstencion" ? s + (tab === "sen" ? p.sen : p.cam) : s, 0);
  const sinVotar = totalIntegrantes - favor - contra - abstencion;
  
  const umbral = {
    simple: contra + abstencion + 1,
    absoluta: Math.floor(totalIntegrantes / 2) + 1,
    dos_tercios: Math.ceil(totalIntegrantes * 2 / 3),
    tres_quintos: Math.ceil(totalIntegrantes * 3 / 5),
  }[majority];

  const aprueba = favor >= umbral;
  const falta = umbral - favor;
  const hayEmpate = tab === "sen" && (majority === "simple" || majority === "absoluta") && favor > 0 && favor === (contra + abstencion);
  const apruebaPorEmpate = hayEmpate && presidentialTieBreak === "favor";
  const mostrarResultados = sinVotar === 0 || votoFinalizado;

  const bloques = ["Gobierno", "Independientes", "Oposición"] as const;

  const handleSeatEnter = useCallback((e: React.MouseEvent<SVGCircleElement>, seat: typeof seats[number]) => {
    setSvgHover({
      id: seat.id,        // ← añade esta línea
      sigla: seat.sigla,
      memberName: seat.memberName,
      memberCirc: seat.memberCirc,
      memberPeriodo: seat.memberPeriodo,
      x: e.clientX,
      y: e.clientY
    });
    setMesaHover(null);
  }, []);

  const handleMesaEnter = useCallback((e: React.MouseEvent<SVGCircleElement>, m: typeof mesa[number]) => {
    setMesaHover({ cargo: m.cargo, name: m.name, party: m.party, x: e.clientX, y: e.clientY });
    setSvgHover(null);
  }, [mesa]);

  const handleSvgMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (svgHover) setSvgHover(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null);
    if (mesaHover) setMesaHover(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null);
  }, [svgHover, mesaHover]);

  const statusText = (() => {
    if (mesaHover) return `Mesa Directiva · ${mesaHover.cargo} — ${mesaHover.name} (${mesaHover.party})`;
    if (svgHover) {
      const label = svgHover.memberName.startsWith("[") ? svgHover.memberName : `${svgHover.memberName} · ${svgHover.sigla} · ${svgHover.memberCirc}`;
      return label;
    }
    return "Pasa el cursor sobre un escaño o la mesa directiva";
  })();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8" onClick={() => setActiveFilter(null)}>
      <div className="flex items-center gap-4 mb-6">
        <img src={congresoBanner} alt="Congreso de Costa Estrella" className="h-10 w-auto" />
        <div>
          <h2 className="text-xl font-bold text-foreground">Hemiciclo del Congreso</h2>
          <p className="text-sm text-muted-foreground">Distribución de escaños 2022-2026</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Gobierno", value: gov, pct: Math.round(gov / total * 100), color: "text-rose-500" },
          { label: "Independientes", value: ind, pct: Math.round(ind / total * 100), color: "text-amber-600 dark:text-amber-400" },
          { label: "Oposición", value: opo, pct: Math.round(opo / total * 100), color: "text-blue-600 dark:text-blue-400" },
        ].map(c => (
          <div
            key={c.label}
            className={`bg-card border border-border rounded-lg p-3 cursor-pointer transition-all
              ${activeFilter?.type === "bloque" && activeFilter.value === c.label
                ? "ring-2 ring-offset-1 ring-offset-background border-opacity-100 brightness-110"
                : "hover:bg-muted/20"
              }`}
            onClick={(e) => { e.stopPropagation(); setActiveFilter(
              activeFilter?.type === "bloque" && activeFilter.value === c.label
                ? null
                : { type: "bloque", value: c.label }
            );}}
          >
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-xs text-muted-foreground">{c.pct}%</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6" data-testid="hemiciclo-tabs">
        {(["sen", "cam"] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setSvgHover(null); setMesaHover(null); setActiveFilter(null); }}
            data-testid={`tab-${t}`}
            className={`px-4 py-1.5 rounded-lg text-sm border transition-all ${tab === t ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}
          >
            {t === "sen" ? "Senado (100)" : "Cámara (255)"}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4 mb-6">
        <svg
          viewBox="0 0 500 310"
          className="w-full max-w-2xl mx-auto block"
          aria-label="Hemiciclo del Congreso de Costa Estrella"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => { setSvgHover(null); setMesaHover(null); }}
          onClick={(e) => e.stopPropagation()}
        >
          
          {seats.map((seat) => {
            const isHovered = svgHover?.id === seat.id;

            // Color en modo simulador
            const simColor = simMode
              ? votes[seat.sigla] === "favor" ? "#00a63e"
              : votes[seat.sigla] === "contra" ? "#e7000b"
              : votes[seat.sigla] === "abstencion" ? "#f59e0b"
              : seat.color  // sin votar → gris
              : seat.color; // modo normal → color del partido

            return (
              <circle
                key={seat.id}
                cx={seat.x.toFixed(1)}
                cy={seat.y.toFixed(1)}
                r={isHovered ? CIRCLE_R + 1 : CIRCLE_R}
                fill={simColor}
                stroke={isHovered ? "white" : "transparent"}
                strokeWidth={isHovered ? "1.5" : "0"}
                opacity={simMode ? (votes[seat.sigla] ? 1 : 0.25) : isFiltered(seat) ? 0.15 : 1}
                style={{ cursor: "pointer", transition: "fill 0.2s, r 0.1s, stroke-width 0.1s, opacity 0.2s" }}
                onMouseEnter={e => handleSeatEnter(e, seat)}
              />
            );
          })}

          {mesaPos.map((pos, i) => {
            const m = mesa[i];
          const color = (() => {
            if (!simMode) return PARTY_COLORS[m.party] || "#888";
            // La VP del Senado no vota (salvo empate) → siempre gris
            if (tab === "sen" && m.cargo === "Presidencia") {
              if (!hayEmpate) return "#6b7280"; // no vota → gris
              // En empate vota → se colorea según si su voto aprobaría
              return apruebaPorEmpate ? "#22c55e" : "#ef4444";
            }
            // Los demás miembros de la mesa votan con su partido
            const voto = votes[m.party];
            if (voto === "favor") return "#00a63e";
            if (voto === "contra") return "#e7000b";
            if (voto === "abstencion") return "#f59e0b";
            return PARTY_COLORS[m.party] || "#888"; // sin votar → color original
          })();
            const isHovered = mesaHover?.name === m.name;
            return (
              <g key={i}>
                <circle
                  cx={pos.x.toFixed(1)}
                  cy={pos.y.toFixed(1)}
                  r={isHovered ? MESA_R + 1 : MESA_R}
                  fill={color}
                  stroke={isHovered ? "white" : "rgba(255,255,255,0.4)"}
                  strokeWidth={isHovered ? "1.5" : "0.8"}
                  opacity={
                    simMode 
                      ? (m.cargo === "Presidencia" && tab === "sen")
                        ? (hayEmpate ? 1 : 0.25) // La presidenta solo resalta en empate
                        : (votes[m.party] ? 1 : 0.25) // El resto resalta si su partido votó
                      : 1
                  }
                  style={{ cursor: "pointer", transition: "r 0.1s" }}
                  onMouseEnter={e => handleMesaEnter(e, m)}
                />
                <text
                  x={pos.x.toFixed(1)}
                  y={(pos.y - MESA_R - 3).toFixed(1)}
                  textAnchor="middle"
                  fontSize="5.5"
                  fill="currentColor"
                  opacity="0.55"
                  style={{ pointerEvents: "none" }}
                >
                  {m.short}
                </text>
              </g>
            );
          })}

          <text x={CX} y={CY + 30} textAnchor="middle" fontSize="6.5" fill="currentColor" opacity="0.35">Mesa Directiva</text>
          <text x={CX} y={CY - 25} textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.35">{total} escaños</text>
        </svg>

        <p className="text-center text-xs text-muted-foreground mt-2 min-h-4 truncate px-4">
          {statusText}
        </p>
      </div>

      {svgHover && (
        <MemberSeatCard
          sigla={svgHover.sigla}
          memberName={svgHover.memberName}
          memberCirc={svgHover.memberCirc}
          memberPeriodo={svgHover.memberPeriodo}
          x={svgHover.x}
          y={svgHover.y}
        />
      )}
      {mesaHover && (
        <MemberSeatCard
          sigla={mesaHover.party}
          memberName={mesaHover.name}
          memberCirc={mesaHover.cargo}
          memberPeriodo="Mesa Directiva"
          x={mesaHover.x}
          y={mesaHover.y}
        />
      )}

      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-muted-foreground">Distribución de escaños</p>
        <button
          onClick={() => { setSimMode(!simMode); setVotes({}); }}
          className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${
            simMode
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-transparent border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          {simMode ? "✕ Salir del simulador" : "⚖ Simular votación"}
        </button>
      </div>

      {simMode && (
        <div className="bg-card border border-border rounded-xl p-4 mb-4">
          {/* Selector de Mayoría */}
          <div className="flex flex-wrap gap-2 mb-4 items-center">
            <span className="text-xs text-muted-foreground">Mayoría requerida:</span>
            {([
              { key: "simple", label: "Simple" },
              { key: "absoluta", label: "Absoluta" },
              { key: "tres_quintos", label: "3/5" },
              { key: "dos_tercios", label: "2/3" },
            ] as const).map(m => (
              <button
                key={m.key}
                onClick={() => setMajority(m.key)}
                className={`px-3 py-1 text-xs rounded-lg border transition-all ${
                  majority === m.key
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {/* Cálculo visual del umbral en el botón */}
                {m.label} ({
                  m.key === "simple" 
                    ? (contra + abstencion + 1) 
                    : m.key === "absoluta" 
                      ? Math.floor(totalIntegrantes / 2) + 1 
                      : m.key === "tres_quintos" 
                        ? Math.ceil(totalIntegrantes * 3 / 5) 
                        : Math.ceil(totalIntegrantes * 2 / 3)
                })
              </button>
            ))}
          </div>

          {/* Contadores de Votos */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            {[
              { label: "A favor", value: favor, color: "text-green-500" },
              { label: "En contra", value: contra, color: "text-red-500" },
              { label: "Abstención", value: abstencion, color: "text-amber-500" },
              { label: "Sin votar", value: sinVotar, color: "text-muted-foreground" },
            ].map(c => (
              <div key={c.label} className="bg-muted/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">{c.label}</p>
                <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
              </div>
            ))}
          </div>

          {/* Voto Dirimente (Aparece instantáneamente si hay empate) */}
          {hayEmpate && (
            <div className="flex items-center gap-2 mb-4 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg animate-in zoom-in duration-200">
              <span className="text-xs font-medium text-blue-400">Voto dirimente (Presidencia):</span>
              <button 
                onClick={() => setPresidentialTieBreak("favor")}
                className={`px-3 py-1 text-xs font-bold rounded transition-all ${presidentialTieBreak === "favor" ? "bg-green-600 text-white shadow-md" : "bg-muted text-muted-foreground"}`}
              >A favor</button>
              <button 
                onClick={() => setPresidentialTieBreak("contra")}
                className={`px-3 py-1 text-xs font-bold rounded transition-all ${presidentialTieBreak === "contra" ? "bg-red-600 text-white shadow-md" : "bg-muted text-muted-foreground"}`}
              >En contra</button>
            </div>
          )}

          {/* Resultados o Botón de Cierre */}
          {!mostrarResultados ? (
            <button 
              onClick={() => setVotoFinalizado(true)}
              className="w-full py-3 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 rounded-lg text-sm font-bold transition-all"
            >
              🔒 Finalizar votación y ver resultados (Faltan {sinVotar} escaños)
            </button>
          ) : (
            <div className={`rounded-lg p-3 text-center font-semibold text-sm transition-all duration-500 ${
              hayEmpate 
                ? (apruebaPorEmpate ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30") 
                : (aprueba ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30")
            }`}>
              <div className="flex flex-col gap-1">
                {hayEmpate ? (
                  apruebaPorEmpate 
                    ? `✓ Aprobado por voto dirimente — ${favor + 1} votos (Desempate sobre ${favor} vs ${contra + abstencion})`
                    : `✗ Rechazado — Empate en ${favor} votos (Voto dirimente negativo)`
                ) : aprueba ? (
                  `✓ Aprobado — ${favor} votos afirmativos (Umbral: ${umbral})`
                ) : (
                  `✗ Rechazado — ${favor} votos afirmativos (Faltan ${umbral - favor} para el umbral de ${umbral})`
                )}

                {votoFinalizado && sinVotar > 0 && (
                  <button 
                    onClick={() => setVotoFinalizado(false)}
                    className="text-[10px] mt-2 underline opacity-50 hover:opacity-100"
                  >
                    Reanudar votación
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="border border-border rounded-xl overflow-hidden">
        <div className={`grid bg-muted/50 border-b border-border ${simMode ? "grid-cols-[3fr_64px_64px_120px]" : "grid-cols-[2fr_3fr_64px_64px_80px]"}`}>
          {(simMode
            ? ["Partido", "Escaños", "%", "Voto"]
            : ["Bloque", "Partido", "Escaños", "%", ""]
          ).map((h, i) => (
            <div key={i} className="px-3 py-2 text-xs font-medium text-muted-foreground text-right first:text-left">{h}</div>
          ))}
        </div>

        {bloques.map(bl => {
          const bParties = currentParties.filter(p => p.bloque === bl && (tab === "sen" ? p.sen : p.cam) > 0);
          const bTotal = bParties.reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);
          if (!bParties.length) return null;
          return (
            <div key={bl}>
              <div
                className={`px-3 py-1.5 border-b border-border text-xs font-semibold transition-colors ${
                  !simMode ? "cursor-pointer" : ""
                } ${
                  !simMode && activeFilter?.type === "bloque" && activeFilter.value === bl
                    ? "bg-muted/60 text-foreground"
                    : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                }`}
                onClick={(e) => { if (!simMode) { e.stopPropagation(); setActiveFilter(activeFilter?.type === "bloque" && activeFilter.value === bl ? null : { type: "bloque", value: bl }); }}}
              >
                {bl} · {bTotal} escaños ({Math.round(bTotal / total * 100)}%)
              </div>

              {bParties.map(p => {
                const n = tab === "sen" ? p.sen : p.cam;
                const pct = Math.round(n / total * 100);
                const voto = votes[p.sigla] ?? null;
                return (
                  <div
                    key={p.sigla}
                    className={`grid border-b border-border transition-colors items-center ${
                      simMode ? "grid-cols-[3fr_64px_64px_120px]" : "grid-cols-[2fr_3fr_64px_64px_80px]"
                    } ${
                      !simMode ? "cursor-pointer hover:bg-muted/20" : ""
                    } ${
                      !simMode && activeFilter?.type === "party" && activeFilter.value === p.sigla ? "bg-muted/40" : ""
                    }`}
                    onClick={(e) => { if (!simMode) { e.stopPropagation(); setActiveFilter(activeFilter?.type === "party" && activeFilter.value === p.sigla ? null : { type: "party", value: p.sigla }); }}}
                    data-testid={`party-row-${p.sigla}`}
                  >
                    {/* Columna partido */}
                    <div className="px-3 py-2">
                      <PartyTooltip sigla={p.sigla} className="inline-block">
                        <div className="cursor-default flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
                          <div>
                            <p className="text-sm font-medium text-foreground leading-tight">{p.name}</p>
                            <p className="text-xs text-muted-foreground">{p.sigla}</p>
                          </div>
                        </div>
                      </PartyTooltip>
                    </div>

                    {/* Escaños */}
                    <div className="px-3 py-2 text-right text-sm font-semibold text-foreground tabular-nums">{n}</div>

                    {/* % */}
                    <div className="px-3 py-2 text-right text-sm text-muted-foreground tabular-nums">{pct}%</div>

                    {/* Barra o botones de voto */}
                    {simMode ? (
                      <div className="px-3 py-2 flex gap-1">
                        {([
                          { key: "favor", label: "✓", active: "bg-green-600 text-white", inactive: "border-border text-muted-foreground hover:border-green-500 hover:text-green-500" },
                          { key: "abstencion", label: "—", active: "bg-amber-500 text-white", inactive: "border-border text-muted-foreground hover:border-amber-500 hover:text-amber-500" },
                          { key: "contra", label: "✗", active: "bg-red-600 text-white", inactive: "border-border text-muted-foreground hover:border-red-500 hover:text-red-500" },
                        ] as const).map(btn => (
                          <button
                            key={btn.key}
                            onClick={(e) => { e.stopPropagation(); setVotes(v => ({ ...v, [p.sigla]: v[p.sigla] === btn.key ? null : btn.key })); }}
                            className={`flex-1 py-1 text-xs font-bold rounded border transition-all ${voto === btn.key ? btn.active : `bg-transparent border ${btn.inactive}`}`}
                          >
                            {btn.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3 py-2">
                        <div className="h-1 rounded-full" style={{ background: p.color, width: `${Math.max(pct * 1.8, 4)}px`, maxWidth: "64px" }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
