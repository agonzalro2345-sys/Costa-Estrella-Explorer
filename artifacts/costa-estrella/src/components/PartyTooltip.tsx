import { useState, useRef, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { PARTIES, PARTY_COLORS, BLOQUE_COLORS, contrastText } from "@/data/costaEstrella";

import pcceImg from "@assets/Copia_de_PS_(17)_1778386469268.png";
import apaImg from "@assets/Copia_de_PS_(24)_1778386469266.png";
import ptImg from "@assets/Copia_de_PS_(11)_1778386469269.png";
import proImg from "@assets/Copia_de_PS_(23)_1778386469267.png";
import pvImg from "@assets/Copia_de_PS_1778386469273.png";
import deImg from "@assets/Copia_de_PS_(26)_1778386469265.png";
import psdImg from "@assets/PS_(2)_1778386469273.png";
import peImg from "@assets/Copia_de_PS_(2)_1778386469271.png";
import prdImg from "@assets/Copia_de_PS_(19)_1778386469267.png";
import pdcImg from "@assets/Copia_de_PS_(6)_1778386469270.png";
import plImg from "@assets/Partido_Liberal_(1)_1778386469273.png";
import pcImg from "@assets/Copia_de_PS_(1)_1778386469272.png";
import ccImg from "@assets/Podcast_Show_Logo__2_-removebg-preview_1778386469274.png";
import rnImg from "@assets/Copia_de_PS_1778386385381.png";
import pnlImg from "@assets/Copia_de_PS_(8)_1778386469270.png";
import flImg from "@assets/Copia_de_PS_(16)_1778386469269.png";

export const PARTY_LOGOS: Record<string, string> = {
  PCCE: pcceImg,
  APA: apaImg,
  PT: ptImg,
  PRO: proImg,
  PV: pvImg,
  "D&E": deImg,
  PSD: psdImg,
  PE: peImg,
  PRD: prdImg,
  PDC: pdcImg,
  PL: plImg,
  PC: pcImg,
  CC: ccImg,
  RN: rnImg,
  PNL: pnlImg,
  "F&L": flImg,
};

interface TooltipCard {
  sigla: string;
  x: number;
  y: number;
}

export function PartyTooltipCard({ sigla, x, y }: TooltipCard) {
  const party = PARTIES.find(p => p.sigla === sigla);
  if (!party) return null;

  const logo = PARTY_LOGOS[sigla];
  const bg = PARTY_COLORS[sigla] || "#888";
  const fg = contrastText(bg);
  const bloqueBg = BLOQUE_COLORS[party.bloque];
  const bloqueFg = contrastText(bloqueBg);

  const cardW = 220;
  const cardH = 130;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let left = x + 14;
  let top = y - 20;

  if (left + cardW > vw - 8) left = x - cardW - 10;
  if (top + cardH > vh - 8) top = vh - cardH - 8;
  if (top < 8) top = 8;

  return createPortal(
    <div
      className="fixed z-[9999] pointer-events-none"
      style={{ left, top }}
    >
      <div className="bg-card border border-border rounded-xl shadow-xl overflow-hidden w-[220px]" style={{ boxShadow: `0 8px 32px ${bg}33` }}>
        <div className="flex gap-0">
          {logo && (
            <div className="w-20 h-20 flex-shrink-0 overflow-hidden bg-muted">
              <img src={logo} alt={party.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex-1 p-2.5 flex flex-col gap-1.5 min-w-0">
            <p className="text-xs font-bold text-foreground leading-tight">{party.name}</p>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded" style={{ background: bg, color: fg }}>{sigla}</span>
              <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ background: bloqueBg, color: bloqueFg }}>{party.bloque}</span>
            </div>
            <div className="flex gap-2 text-xs text-muted-foreground">
              <span><strong className="text-foreground">{party.sen}</strong> sen.</span>
              <span><strong className="text-foreground">{party.cam}</strong> rep.</span>
            </div>
          </div>
        </div>
        <div className="h-1" style={{ background: bg }} />
      </div>
    </div>,
    document.body
  );
}

interface PartyTooltipProps {
  sigla: string;
  children: React.ReactNode;
  className?: string;
}

export function PartyTooltip({ sigla, children, className }: PartyTooltipProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    setPos({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseEnter = useCallback((e: React.MouseEvent) => {
    setPos({ x: e.clientX, y: e.clientY });
    document.addEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  const handleMouseLeave = useCallback(() => {
    setPos(null);
    document.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  useEffect(() => {
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return (
    <>
      <span
        ref={ref}
        className={className}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </span>
      {pos && <PartyTooltipCard sigla={sigla} x={pos.x} y={pos.y} />}
    </>
  );
}
