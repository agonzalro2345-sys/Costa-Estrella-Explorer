import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { EXEC_DATA, PARTY_COLORS, contrastText, type ExecPerson } from "@/data/costaEstrella";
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

const ID_BANNER: Record<string, string> = {
  pres: presImg,
  vp: vpImg,
  jgm: jgmImg,
  mint: intImg,
  mrex: canImg,
  meco: ecoImg,
  mdef: defImg,
  mjus: jusImg,
  medu: eduImg,
  sgp: sgpImg,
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

interface OrgNodeProps {
  node: ExecPerson;
  query: string;
  depth: number;
}

function OrgNode({ node, query, depth }: OrgNodeProps) {
  const [open, setOpen] = useState(depth < 1);
  const hasChildren = !!node.children?.length;
  const bg = PARTY_COLORS[node.party] || "#888780";
  const fg = contrastText(bg);
  const banner = node.id ? ID_BANNER[node.id] : undefined;

  if (query && !matchSearch(node, query)) return null;

  return (
    <div className={depth > 0 ? "ml-5 border-l border-border pl-3" : ""}>
      {banner ? (
        <div className="mb-1">
          <img src={banner} alt={node.role} className="h-8 w-auto rounded overflow-hidden" />
        </div>
      ) : null}
      <div
        className={`flex items-center gap-2 rounded-lg px-3 py-2 mb-1 cursor-pointer border border-transparent hover:bg-muted/40 transition-colors ${depth === 0 ? "bg-card border-border shadow-sm" : "bg-muted/20"}`}
        style={{ borderLeftColor: bg, borderLeftWidth: "3px" }}
        onClick={() => hasChildren && setOpen(o => !o)}
        data-testid={`exec-node-${node.id || node.name.slice(0, 10)}`}
      >
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: bg }} />
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium text-foreground leading-tight ${depth === 0 ? "font-semibold" : ""}`}>{node.name}</p>
          <p className="text-xs text-muted-foreground truncate">{node.role}</p>
        </div>
        <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: bg, color: fg }}>{node.party}</span>
        {hasChildren && (
          <span className="text-muted-foreground flex-shrink-0">
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </span>
        )}
      </div>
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
            <div key={party} className="flex items-center gap-3" data-testid={`dist-bar-${party}`}>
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
      <div className="flex items-center gap-4 mb-6">
        <img src={presImg} alt="Presidencia de la República" className="h-8 w-auto" />
        <div>
          <h2 className="text-xl font-bold text-foreground">Poder Ejecutivo</h2>
          <p className="text-sm text-muted-foreground">Gobierno de Tomás León Rosenbauer · Período 2022-2026</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {(["org", "dist"] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            data-testid={`tab-exec-${t}`}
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
              data-testid="search-ejecutivo"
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
