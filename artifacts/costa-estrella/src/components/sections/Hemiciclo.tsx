import { useState, useCallback } from "react";
import { PARTIES } from "@/data/costaEstrella";
import { PartyTooltip, PartyTooltipCard } from "@/components/PartyTooltip";
import congresoBanner from "@assets/Costa_Estrella_(4)_1778385007802.png";

type Tab = "sen" | "cam";

interface SvgHover {
  sigla: string;
  x: number;
  y: number;
}

const CIRCLE_R = 5.5;
const SPACING = 12;
const CX = 250;
const CY = 270;
const R0 = 68;
const DR = 30;

function buildSeats(tab: Tab) {
  const seats: { color: string; sigla: string; name: string; bloque: string }[] = [];
  [...PARTIES].sort((a, b) => a.order - b.order).forEach(p => {
    const n = tab === "sen" ? p.sen : p.cam;
    for (let i = 0; i < n; i++) seats.push({ color: p.color, sigla: p.sigla, name: p.name, bloque: p.bloque });
  });
  return seats;
}

function hemiLayout(n: number) {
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

export default function Hemiciclo() {
  const [tab, setTab] = useState<Tab>("sen");
  const [svgHover, setSvgHover] = useState<SvgHover | null>(null);

  const seats = buildSeats(tab);
  const positions = hemiLayout(seats.length);

  const total = tab === "sen" ? 100 : 255;
  const gov = PARTIES.filter(p => p.bloque === "Gobierno").reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);
  const ind = PARTIES.filter(p => p.bloque === "Independientes").reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);
  const opo = PARTIES.filter(p => p.bloque === "Oposición").reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);

  const bloques = ["Gobierno", "Independientes", "Oposición"] as const;

  const handleSvgCircleEnter = useCallback((e: React.MouseEvent<SVGCircleElement>, sigla: string) => {
    setSvgHover({ sigla, x: e.clientX, y: e.clientY });
  }, []);

  const handleSvgMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (svgHover) setSvgHover(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null);
  }, [svgHover]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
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
          <div key={c.label} className="bg-card border border-border rounded-lg p-3">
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
            onClick={() => setTab(t)}
            data-testid={`tab-${t}`}
            className={`px-4 py-1.5 rounded-lg text-sm border transition-all ${tab === t ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}
          >
            {t === "sen" ? "Senado (100)" : "Cámara (255)"}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4 mb-6">
        <svg
          viewBox="0 0 500 280"
          className="w-full max-w-2xl mx-auto block"
          aria-label="Hemiciclo del Congreso de Costa Estrella"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => setSvgHover(null)}
        >
          <line x1="20" y1={CY} x2="480" y2={CY} stroke="currentColor" strokeWidth="0.5" opacity="0.2" />
          {positions.map((pos, i) => {
            if (!seats[i]) return null;
            const seat = seats[i];
            const isHovered = svgHover?.sigla === seat.sigla;
            return (
              <circle
                key={i}
                cx={pos.x.toFixed(1)}
                cy={pos.y.toFixed(1)}
                r={isHovered ? CIRCLE_R + 1 : CIRCLE_R}
                fill={seat.color}
                stroke={isHovered ? "white" : "transparent"}
                strokeWidth={isHovered ? "1.5" : "0"}
                style={{ cursor: "pointer", transition: "r 0.1s, stroke-width 0.1s" }}
                onMouseEnter={e => handleSvgCircleEnter(e, seat.sigla)}
              />
            );
          })}
          <text x={CX} y={CY - 4} textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.4">{seats.length} escaños</text>
        </svg>
        <p className="text-center text-xs text-muted-foreground mt-2 min-h-4">
          {svgHover
            ? (() => { const p = PARTIES.find(x => x.sigla === svgHover.sigla); return p ? `${p.name} (${p.sigla}) · ${p.bloque}` : ""; })()
            : "Pasa el cursor sobre un escaño para ver el partido"}
        </p>
      </div>

      {svgHover && <PartyTooltipCard sigla={svgHover.sigla} x={svgHover.x} y={svgHover.y} />}

      <div className="border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-[2fr_3fr_64px_64px_80px] bg-muted/50 border-b border-border">
          {["Bloque", "Partido", "Escaños", "%", ""].map((h, i) => (
            <div key={i} className="px-3 py-2 text-xs font-medium text-muted-foreground text-right first:text-left [&:nth-child(2)]:text-left">{h}</div>
          ))}
        </div>
        {bloques.map(bl => {
          const bParties = [...PARTIES].sort((a, b) => a.order - b.order).filter(p => p.bloque === bl && (tab === "sen" ? p.sen : p.cam) > 0);
          const bTotal = bParties.reduce((s, p) => s + (tab === "sen" ? p.sen : p.cam), 0);
          if (!bParties.length) return null;
          return (
            <div key={bl}>
              <div className="px-3 py-1.5 bg-muted/30 border-b border-border text-xs font-semibold text-muted-foreground">
                {bl} · {bTotal} escaños ({Math.round(bTotal / total * 100)}%)
              </div>
              {bParties.map(p => {
                const n = tab === "sen" ? p.sen : p.cam;
                const pct = Math.round(n / total * 100);
                return (
                  <div key={p.sigla} className="grid grid-cols-[2fr_3fr_64px_64px_80px] border-b border-border hover:bg-muted/20 transition-colors items-center" data-testid={`party-row-${p.sigla}`}>
                    <div className="px-3 py-2 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
                      <span className="text-xs text-muted-foreground">{p.bloque}</span>
                    </div>
                    <div className="px-3 py-2">
                      <PartyTooltip sigla={p.sigla} className="inline-block">
                        <div className="cursor-default">
                          <p className="text-sm font-medium text-foreground leading-tight hover:underline decoration-dotted">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.sigla}</p>
                        </div>
                      </PartyTooltip>
                    </div>
                    <div className="px-3 py-2 text-right text-sm font-semibold text-foreground tabular-nums">{n}</div>
                    <div className="px-3 py-2 text-right text-sm text-muted-foreground tabular-nums">{pct}%</div>
                    <div className="px-3 py-2">
                      <div className="h-1 rounded-full" style={{ background: p.color, width: `${Math.max(pct * 1.8, 4)}px`, maxWidth: "64px" }} />
                    </div>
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
