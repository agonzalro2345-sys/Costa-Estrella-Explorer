import { useState, useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { EXEC_DATA, PARTY_COLORS, contrastText, type ExecPerson } from "@/data/costaEstrella";

// Ministry / entity banners
import presImg from "@assets/2_1778384950514.png";
import vpImg from "@assets/3_1778384959919.png";
import jgmImg from "@assets/4_1778384970035.png";
import intImg from "@assets/5_1778384983910.png";
import canImg from "@assets/6_1778384983911.png";
import ecoImg from "@assets/7_1778384983911.png";
import defImg from "@assets/8_1778384983912.png";
import jusImg from "@assets/9_1778384983913.png";
import eduImg from "@assets/10_1778384983913.png";
import sgpImg from "@assets/22_1778384994730.png";
import salImg from "@assets/11_1778386893882.png";
import traImg from "@assets/12_1778386893890.png";
import enImg from "@assets/13_1778386893891.png";
import ambImg from "@assets/14_1778386893891.png";
import agrImg from "@assets/15_1778386893892.png";
import proImg from "@assets/16_1778386893892.png";
import infImg from "@assets/17_1778386893893.png";
import vivImg from "@assets/18_1778386893893.png";
import cieImg from "@assets/19_1778386893893.png";
import culImg from "@assets/20_1778386893894.png";
import iguImg from "@assets/21_1778386893894.png";
import sieImg from "@assets/23_1778386893894.png";
import stpImg from "@assets/24_1778386893895.png";

// Official portraits
import presPhoto from "@assets/Presidente_1778485409304.jpeg";
import vpPhoto from "@assets/vicepresidenta_1778485409305.jpg";
import jgmPhoto from "@assets/jefatura_1778485409304.jpeg";
import mintPhoto from "@assets/interior_1778485409304.jpg";
import mrexPhoto from "@assets/cancilleria_1778485409301.png";
import mecoPhoto from "@assets/economía_1778485409303.jpg";
import mdefPhoto from "@assets/defensa_1778485409302.jpg";
import mjusPhoto from "@assets/justicia_1778485409304.jpg";
import meduPhoto from "@assets/Educación_1778485409303.jpg";
import msalPhoto from "@assets/salud_1778485409304.jpg";
import mtraPhoto from "@assets/TRABAJO_1778485409305.jpg";
import menPhoto from "@assets/eNERGÍA_1778485409303.webp";
import mambPhoto from "@assets/AMBIENTE_1778485409300.jpg";
import magrPhoto from "@assets/AGRICULTURA_1778485409297.jpg";
import mproPhoto from "@assets/DESARROLLO_PRODUCTIVO_1778485409303.webp";
import minfPhoto from "@assets/obras_publicas_1778485409304.jpg";
import mvivPhoto from "@assets/Vivienda_1778485409305.jpg";
import mciePhoto from "@assets/ciencias_1778485409301.jpg";
import mculPhoto from "@assets/cultura_1778485409301.jpg";
import miguPhoto from "@assets/igualdad_1778485409303.webp";
import siePhoto from "@assets/inteligencia_1778485578952.jpg";
import sgpPhoto from "@assets/secr._gneral_presidencia_1778485578961.jpg";
import stpPhoto from "@assets/transparencia_1778485578961.png";

const ID_BANNER: Record<string, string> = {
  pres: presImg, vp: vpImg, jgm: jgmImg, mint: intImg,
  mrex: canImg, meco: ecoImg, mdef: defImg, mjus: jusImg,
  medu: eduImg, sgp: sgpImg, msal: salImg, mtra: traImg,
  men: enImg, mamb: ambImg, magr: agrImg, mpro: proImg,
  minf: infImg, mviv: vivImg, mcie: cieImg, mcul: culImg,
  migu: iguImg, sie: sieImg, stp: stpImg,
};

const ID_PHOTO: Record<string, string> = {
  pres: presPhoto, vp: vpPhoto, jgm: jgmPhoto, mint: mintPhoto,
  mrex: mrexPhoto, meco: mecoPhoto, mdef: mdefPhoto, mjus: mjusPhoto,
  medu: meduPhoto, msal: msalPhoto, mtra: mtraPhoto, men: menPhoto,
  mamb: mambPhoto, magr: magrPhoto, mpro: mproPhoto, minf: minfPhoto,
  mviv: mvivPhoto, mcie: mciePhoto, mcul: mculPhoto, migu: miguPhoto,
  sie: siePhoto, sgp: sgpPhoto, stp: stpPhoto,
};

function flattenPeople(nodes: ExecPerson[]): ExecPerson[] {
  const acc: ExecPerson[] = [];
  for (const n of nodes) {
    acc.push(n);
    if (n.children) acc.push(...flattenPeople(n.children));
  }
  return acc;
}

const ALL_PEOPLE = flattenPeople(EXEC_DATA);

function partyCounts(): Record<string, number> {
  const c: Record<string, number> = {};
  ALL_PEOPLE.forEach(n => { c[n.party] = (c[n.party] || 0) + 1; });
  return c;
}

function matchSearch(node: ExecPerson, q: string): boolean {
  if (!q) return true;
  if (node.name.toLowerCase().includes(q)) return true;
  if (node.role.toLowerCase().includes(q)) return true;
  if (node.party.toLowerCase().includes(q)) return true;
  if (node.children?.some(c => matchSearch(c, q))) return true;
  return false;
}

interface ExecTooltipCardProps {
  nodeId: string;
  role: string;
  name: string;
  party: string;
  x: number;
  y: number;
}

function ExecTooltipCard({ nodeId, role, name, party, x, y }: ExecTooltipCardProps) {
  const banner = ID_BANNER[nodeId];
  const photo = ID_PHOTO[nodeId];
  if (!banner) return null;

  const cardW = 300;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardH = 160;

  let left = x + 16;
  let top = y - 10;
  if (left + cardW > vw - 8) left = x - cardW - 12;
  if (top + cardH > vh - 8) top = vh - cardH - 8;
  if (top < 8) top = 8;

  const bg = PARTY_COLORS[party] || "#888780";
  const fg = contrastText(bg);

  return createPortal(
    <div className="fixed z-[9999] pointer-events-none" style={{ left, top }}>
      <div className="bg-card border border-border rounded-xl shadow-2xl overflow-hidden" style={{ width: cardW }}>
        <img src={banner} alt={role} className="w-full object-cover" style={{ height: 62, objectPosition: "center" }} />
        <div className="flex items-center gap-3 px-3 py-2.5">
          {photo && (
            <img
              src={photo}
              alt={name}
              className="rounded-full flex-shrink-0 object-cover border-2 border-border"
              style={{ width: 56, height: 56, objectPosition: "center top" }}
            />
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground leading-tight truncate">{name}</p>
            <p className="text-xs text-muted-foreground leading-snug mt-0.5">{role}</p>
            <span
              className="inline-block text-xs font-semibold px-1.5 py-0.5 rounded-full mt-1"
              style={{ background: bg, color: fg }}
            >
              {party}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface OrgNodeProps {
  node: ExecPerson;
  query: string;
  depth: number;
}

function OrgNode({ node, query, depth }: OrgNodeProps) {
  const [open, setOpen] = useState(depth < 1);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const hasBanner = !!(node.id && ID_BANNER[node.id]);
  const hasChildren = !!node.children?.length;

  const bg = PARTY_COLORS[node.party] || "#888780";
  const fg = contrastText(bg);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    setTooltipPos({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseEnter = useCallback((e: React.MouseEvent) => {
    if (!hasBanner) return;
    setTooltipPos({ x: e.clientX, y: e.clientY });
    document.addEventListener("mousemove", handleMouseMove);
  }, [hasBanner, handleMouseMove]);

  const handleMouseLeave = useCallback(() => {
    setTooltipPos(null);
    document.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  useEffect(() => {
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  if (query && !matchSearch(node, query)) return null;

  return (
    <div className={depth > 0 ? "ml-5 border-l border-border pl-3" : ""}>
      <div
        className={`flex items-center gap-2 rounded-lg px-3 py-2 mb-1 border border-transparent transition-colors ${depth === 0 ? "bg-card border-border shadow-sm" : "bg-muted/20"} ${hasChildren ? "cursor-pointer hover:bg-muted/40" : hasBanner ? "cursor-default hover:bg-muted/30" : "hover:bg-muted/20"}`}
        style={{ borderLeftColor: bg, borderLeftWidth: "3px" }}
        onClick={() => hasChildren && setOpen(o => !o)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: bg }} />
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium text-foreground leading-tight ${depth === 0 ? "font-semibold" : ""}`}>{node.name}</p>
          <p className="text-xs text-muted-foreground truncate">{node.role}</p>
        </div>
        {hasBanner && (
          <span className="text-xs text-muted-foreground/40 flex-shrink-0 hidden sm:inline">◆</span>
        )}
        <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: bg, color: fg }}>{node.party}</span>
        {hasChildren && (
          <span className="text-muted-foreground flex-shrink-0">
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </span>
        )}
      </div>

      {tooltipPos && node.id && (
        <ExecTooltipCard
          nodeId={node.id}
          role={node.role}
          name={node.name}
          party={node.party}
          x={tooltipPos.x}
          y={tooltipPos.y}
        />
      )}

      {hasChildren && (
        <AnimatePresence>
          {(open || !!query) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: "hidden" }}
            >
              {node.children!.map((child, i) => (
                <OrgNode key={i} node={child} query={query} depth={depth + 1} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function DistribucionTab() {
  const counts = partyCounts();
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((s, [, n]) => s + n, 0);
  const maxV = sorted[0][1];
  const govParties = ["PSD", "PV", "PE", "PRO", "PT", "APA", "D&E"];
  const gTotal = govParties.reduce((s, p) => s + (counts[p] || 0), 0);
  const iTotal = counts["Ind."] || 0;
  const ext = total - gTotal - iTotal;

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total cargos", value: total },
          { label: "Bloque Gobierno", value: gTotal, pct: Math.round(gTotal / total * 100) },
          { label: "Independientes", value: iTotal, pct: Math.round(iTotal / total * 100) },
          { label: "Otros partidos", value: ext, pct: Math.round(ext / total * 100) },
        ].map(c => (
          <div key={c.label} className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className="text-xl font-bold text-foreground">{c.value}</p>
            {c.pct != null && <p className="text-xs text-muted-foreground">{c.pct}%</p>}
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {sorted.map(([party, n]) => {
          const bg = PARTY_COLORS[party] || "#888780";
          const fg = contrastText(bg);
          const w = Math.round(n / maxV * 100);
          return (
            <div key={party} className="flex items-center gap-3">
              <span className="w-10 text-xs font-semibold text-right text-foreground flex-shrink-0">{party}</span>
              <div className="flex-1 h-5 bg-muted rounded overflow-hidden">
                <div
                  className="h-full rounded flex items-center px-2 text-xs font-semibold transition-all"
                  style={{ width: `${w}%`, minWidth: "24px", background: bg, color: fg }}
                >
                  {n > 1 ? n : ""}
                </div>
              </div>
              <span className="w-6 text-xs text-muted-foreground flex-shrink-0">{n}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PoderEjecutivo() {
  const [tab, setTab] = useState<"org" | "dist">("org");
  const [search, setSearch] = useState("");
  const query = search.toLowerCase().trim();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-4 mb-2">
        <img src={presImg} alt="Presidencia de la República" className="h-8 w-auto" />
        <div>
          <h2 className="text-xl font-bold text-foreground">Poder Ejecutivo</h2>
          <p className="text-sm text-muted-foreground">Gobierno de Tomás León Rosenbauer · Período 2022-2026</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mb-6 pl-1">
        Pasa el cursor sobre cualquier cargo para ver la imagen institucional y la foto del titular.
      </p>

      <div className="flex gap-2 mb-6">
        {(["org", "dist"] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm border transition-all ${tab === t ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}
          >
            {t === "org" ? "Organigrama" : "Distribución por partido"}
          </button>
        ))}
      </div>

      {tab === "org" && (
        <>
          <div className="relative mb-4">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar persona, cargo o partido..."
              className="w-full pl-8 pr-3 py-1.5 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="space-y-0.5">
            {EXEC_DATA.map((node, i) => (
              <OrgNode key={i} node={node} query={query} depth={0} />
            ))}
          </div>
        </>
      )}

      {tab === "dist" && <DistribucionTab />}
    </div>
  );
}
