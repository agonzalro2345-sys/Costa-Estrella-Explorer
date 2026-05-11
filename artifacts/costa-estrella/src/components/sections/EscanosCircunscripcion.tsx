import { useState, useMemo, Fragment } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import {
  SEN_DATA, CAM_DATA, PARTY_COLORS, BLOQUE_MAP, BLOQUE_COLORS, PARTY_ORDER,
  CONGRESS_SEN, CONGRESS_CAM, getCircKey,
  contrastText, type CircunscripcionSeat,
} from "@/data/costaEstrella";
import { CircPartyTooltip } from "@/components/PartyTooltip";
import congresoBanner from "@assets/Costa_Estrella_(4)_1778385007802.png";

type Tab = "sen" | "cam";

export default function EscanosCircunscripcion() {
  const [tab, setTab] = useState<Tab>("sen");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<"name" | "total">("name");
  const [sortDir, setSortDir] = useState(1);

  function toggleSort(k: "name" | "total") {
    if (sortKey === k) setSortDir(d => d * -1);
    else { setSortKey(k); setSortDir(1); }
  }

  const rawData = tab === "sen" ? SEN_DATA : CAM_DATA;
  const allMembers = tab === "sen" ? CONGRESS_SEN : CONGRESS_CAM;

  const rows = useMemo(() => {
    let data = [...rawData];
    const q = search.toLowerCase().trim();
    if (q) {
      data = data.filter(r =>
        r.name.toLowerCase().includes(q) || Object.keys(r.seats).some(p => p.toLowerCase().includes(q))
      );
    }
    data.sort((a, b) => {
      if (sortKey === "total") {
        const ta = Object.values(a.seats).reduce((s, v) => s + v, 0);
        const tb = Object.values(b.seats).reduce((s, v) => s + v, 0);
        return (ta - tb) * sortDir;
      }
      return a.name.localeCompare(b.name, "es") * sortDir;
    });
    return data;
  }, [tab, search, sortKey, sortDir, rawData]);

  const types = ["Nacional", "Distrito Capital", "Provincia", "Especial"] as const;
  const typeLabel: Record<string, string> = { Nacional: "Circunscripción nacional", "Distrito Capital": "Distrito Capital", Provincia: "Provincias", Especial: "Circunscripciones especiales" };

  const grouped = useMemo(() => {
    if (search.trim() || sortKey === "total") return null;
    const map: Record<string, CircunscripcionSeat[]> = {};
    for (const type of types) {
      const g = rows.filter(r => r.type === type);
      if (g.length) map[type] = g;
    }
    return map;
  }, [rows, search, sortKey]);

  function RowItem({ r }: { r: CircunscripcionSeat }) {
    const total = Object.values(r.seats).reduce((s, v) => s + v, 0);
    const sorted = Object.entries(r.seats).sort((a, b) => PARTY_ORDER.indexOf(a[0]) - PARTY_ORDER.indexOf(b[0]));
    const bGov = sorted.filter(([p]) => BLOQUE_MAP[p] === "Gobierno").reduce((s, [, n]) => s + n, 0);
    const bInd = sorted.filter(([p]) => BLOQUE_MAP[p] === "Independientes").reduce((s, [, n]) => s + n, 0);
    const bOpo = sorted.filter(([p]) => BLOQUE_MAP[p] === "Oposición").reduce((s, [, n]) => s + n, 0);
    const circKey = getCircKey(r.name);
    return (
      <tr className="border-t border-border hover:bg-muted/20 transition-colors">
        <td className="px-3 py-2.5">
          <p className="font-medium text-sm text-foreground">{r.name}</p>
          <p className="text-xs text-muted-foreground">{r.type}</p>
        </td>
        <td className="px-3 py-2.5 text-right font-semibold text-foreground tabular-nums">{total}</td>
        <td className="px-3 py-2.5">
          <div className="flex flex-wrap gap-1">
            {sorted.map(([p, n]) => {
              const bg = PARTY_COLORS[p] || "#888";
              const fg = contrastText(bg);
              const circMembers = allMembers.filter(m => m.party === p && m.circ === circKey);
              return (
                <CircPartyTooltip key={p} sigla={p} circName={r.name} members={circMembers}>
                  <span
                    className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-semibold cursor-default select-none hover:scale-110 transition-transform"
                    style={{ background: bg, color: fg }}
                  >
                    {p} {n}
                  </span>
                </CircPartyTooltip>
              );
            })}
          </div>
        </td>
        <td className="px-3 py-2.5">
          <div className="flex h-2 rounded-full overflow-hidden gap-px min-w-16">
            {([["Gobierno", bGov], ["Independientes", bInd], ["Oposición", bOpo]] as [string, number][]).filter(([, n]) => n > 0).map(([bl, n]) => (
              <div key={bl} style={{ flex: n, background: BLOQUE_COLORS[bl as keyof typeof BLOQUE_COLORS] }} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {bGov > 0 ? `G:${bGov} ` : ""}{bInd > 0 ? `I:${bInd} ` : ""}{bOpo > 0 ? `O:${bOpo}` : ""}
          </p>
        </td>
      </tr>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-4 mb-6">
        <img src={congresoBanner} alt="Congreso de Costa Estrella" className="h-10 w-auto" />
        <div>
          <h2 className="text-xl font-bold text-foreground">Escaños por circunscripción</h2>
          <p className="text-sm text-muted-foreground">Distribución partido a partido, período 2022-2026</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {(["sen", "cam"] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            data-testid={`tab-escanos-${t}`}
            className={`px-4 py-1.5 rounded-lg text-sm border transition-all ${tab === t ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-muted-foreground hover:text-foreground"}`}
          >
            {t === "sen" ? "Senado" : "Cámara"}
          </button>
        ))}
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar circunscripción o partido..."
          data-testid="search-escanos"
          className="w-full pl-8 pr-3 py-1.5 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-muted/50">
              <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">
                <button onClick={() => toggleSort("name")} className="flex items-center gap-1 hover:text-foreground" data-testid="sort-name-escanos">
                  Circunscripción <ArrowUpDown className="h-3 w-3 opacity-50" />
                </button>
              </th>
              <th className="text-right px-3 py-2.5 text-xs font-medium text-muted-foreground">
                <button onClick={() => toggleSort("total")} className="flex items-center gap-1 justify-end hover:text-foreground ml-auto" data-testid="sort-total-escanos">
                  Total <ArrowUpDown className="h-3 w-3 opacity-50" />
                </button>
              </th>
              <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">Distribución <span className="opacity-60">(pasa el cursor sobre cada partido)</span></th>
              <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">Bloques</th>
            </tr>
          </thead>
          <tbody>
            {grouped ? (
              types.filter(t => grouped[t]).map(type => (
                <Fragment key={type}>
                  <tr className="bg-muted/30">
                    <td colSpan={4} className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">{typeLabel[type]}</td>
                  </tr>
                  {grouped[type].map(r => <RowItem key={r.name} r={r} />)}
                </Fragment>
              ))
            ) : (
              rows.map(r => <RowItem key={r.name} r={r} />)
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
