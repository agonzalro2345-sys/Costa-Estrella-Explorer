import { useState, useRef, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { PARTIES, PARTY_COLORS, BLOQUE_COLORS, contrastText, type CongressMember } from "@/data/costaEstrella";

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

function useTooltipPos() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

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

  return { pos, handleMouseEnter, handleMouseLeave };
}

function tooltipPos(x: number, y: number, w: number, h: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = x + 14;
  let top = y - 20;
  if (left + w > vw - 8) left = x - w - 10;
  if (top + h > vh - 8) top = vh - h - 8;
  if (top < 8) top = 8;
  return { left, top };
}

interface PartyHeaderProps {
  sigla: string;
  compact?: boolean;
}

function PartyHeader({ sigla, compact }: PartyHeaderProps) {
  const party = PARTIES.find(p => p.sigla === sigla);
  if (!party) return null;
  const logo = PARTY_LOGOS[sigla];
  const bg = PARTY_COLORS[sigla] || "#888";
  const fg = contrastText(bg);
  const bloqueBg = BLOQUE_COLORS[party.bloque];
  const bloqueFg = contrastText(bloqueBg);
  return (
    <div className="flex gap-0">
      {logo && (
        <div className={`${compact ? "w-14 h-14" : "w-20 h-20"} flex-shrink-0 overflow-hidden bg-muted`}>
          <img src={logo} alt={party.name} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex-1 p-2.5 flex flex-col gap-1.5 min-w-0">
        <p className="text-xs font-bold text-foreground leading-tight">{party.name}</p>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded" style={{ background: bg, color: fg }}>{sigla}</span>
          <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{ background: bloqueBg, color: bloqueFg }}>{party.bloque}</span>
        </div>
        {!compact && (
          <div className="flex gap-2 text-xs text-muted-foreground">
            <span><strong className="text-foreground">{party.sen}</strong> sen.</span>
            <span><strong className="text-foreground">{party.cam}</strong> rep.</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface TooltipCard {
  sigla: string;
  x: number;
  y: number;
}

export function PartyTooltipCard({ sigla, x, y }: TooltipCard) {
  const party = PARTIES.find(p => p.sigla === sigla);
  if (!party) return null;
  const bg = PARTY_COLORS[sigla] || "#888";
  const { left, top } = tooltipPos(x, y, 220, 130);
  return createPortal(
    <div className="fixed z-[9999] pointer-events-none" style={{ left, top }}>
      <div className="bg-card border border-border rounded-xl shadow-xl overflow-hidden w-[220px]" style={{ boxShadow: `0 8px 32px ${bg}33` }}>
        <PartyHeader sigla={sigla} />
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
  const ref = useRef<HTMLSpanElement>(null);
  const { pos, handleMouseEnter, handleMouseLeave } = useTooltipPos();
  return (
    <>
      <span ref={ref} className={className} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
        {children}
      </span>
      {pos && <PartyTooltipCard sigla={sigla} x={pos.x} y={pos.y} />}
    </>
  );
}

interface MemberSeatCardProps {
  sigla: string;
  memberName: string;
  memberCirc: string;
  memberPeriodo: string;
  x: number;
  y: number;
}

export function MemberSeatCard({ sigla, memberName, memberCirc, memberPeriodo, x, y }: MemberSeatCardProps) {
  const party = PARTIES.find(p => p.sigla === sigla);
  if (!party) return null;
  const bg = PARTY_COLORS[sigla] || "#888";
  const isPlaceholder = memberName.startsWith("[");
  const { left, top } = tooltipPos(x, y, 250, 160);
  return createPortal(
    <div className="fixed z-[9999] pointer-events-none" style={{ left, top }}>
      <div className="bg-card border border-border rounded-xl shadow-xl overflow-hidden" style={{ width: 250, boxShadow: `0 8px 32px ${bg}33` }}>
        <div className="px-3 pt-2.5 pb-2">
          {isPlaceholder
            ? <p className="text-xs text-muted-foreground italic">{memberName}</p>
            : <>
                <p className="text-sm font-bold text-foreground leading-tight">{memberName}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{memberCirc}{memberPeriodo ? ` · ${memberPeriodo}` : ""}</p>
              </>
          }
        </div>
        <div className="h-px bg-border mx-3" />
        <PartyHeader sigla={sigla} compact />
        <div className="h-1" style={{ background: bg }} />
      </div>
    </div>,
    document.body
  );
}

interface CircPartyTooltipCardProps {
  sigla: string;
  circName: string;
  members: CongressMember[];
  x: number;
  y: number;
}

export function CircPartyTooltipCard({ sigla, circName, members, x, y }: CircPartyTooltipCardProps) {
  const party = PARTIES.find(p => p.sigla === sigla);
  if (!party) return null;
  const bg = PARTY_COLORS[sigla] || "#888";
  const MAX_SHOW = 9;
  const shown = members.slice(0, MAX_SHOW);
  const extra = members.length - shown.length;
  const cardH = 58 + 56 + shown.length * 22 + (extra > 0 ? 20 : 0) + 4 + 4;
  const { left, top } = tooltipPos(x, y, 260, cardH);
  return createPortal(
    <div className="fixed z-[9999] pointer-events-none" style={{ left, top }}>
      <div className="bg-card border border-border rounded-xl shadow-xl overflow-hidden" style={{ width: 260, boxShadow: `0 8px 32px ${bg}33` }}>
        <PartyHeader sigla={sigla} compact />
        <div className="h-px bg-border mx-3" />
        <div className="px-3 pt-1.5 pb-2">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">{circName}</p>
          {shown.length === 0
            ? <p className="text-xs text-muted-foreground italic">Sin datos</p>
            : shown.map((m, i) => (
                <div key={i} className="flex items-baseline justify-between gap-2 py-0.5">
                  <span className="text-xs text-foreground leading-tight truncate">{m.name}</span>
                  <span className="text-[10px] text-muted-foreground flex-shrink-0">{m.periodo}</span>
                </div>
              ))
          }
          {extra > 0 && <p className="text-[10px] text-muted-foreground mt-0.5">+{extra} más</p>}
        </div>
        <div className="h-1" style={{ background: bg }} />
      </div>
    </div>,
    document.body
  );
}

interface CircPartyTooltipProps {
  sigla: string;
  circName: string;
  members: CongressMember[];
  children: React.ReactNode;
  className?: string;
}

export function CircPartyTooltip({ sigla, circName, members, children, className }: CircPartyTooltipProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { pos, handleMouseEnter, handleMouseLeave } = useTooltipPos();
  return (
    <>
      <span ref={ref} className={className} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
        {children}
      </span>
      {pos && <CircPartyTooltipCard sigla={sigla} circName={circName} members={members} x={pos.x} y={pos.y} />}
    </>
  );
}
