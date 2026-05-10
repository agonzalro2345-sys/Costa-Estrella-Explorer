import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowUpDown, Search } from "lucide-react";
import { TERRITORY_DATA, MAX_POP, TYPE_LABEL, fmt, type TerritoryType } from "@/data/costaEstrella";

const TYPE_COLORS: Record<TerritoryType, string> = {
  prov: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  dc: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
  circ: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  special: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

type SortKey = "name" | "pop" | "sen" | "rep";

export default function Territorio() {
  const [filterType, setFilterType] = useState<TerritoryType | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState(1);
  const [search, setSearch] = useState("");

  function toggleSort(k: SortKey) {
    if (sortKey === k) setSortDir(d => d * -1);
    else { setSortKey(k); setSortDir(1); }
  }

  const rows = useMemo(() => {
    let data = TERRITORY_DATA.filter(d => filterType === "all" || d.type === filterType);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(d => d.name.toLowerCase().includes(q) || d.cap.toLowerCase().includes(q));
    }
    return [...data].sort((a, b) => {
      let av: number | string = sortKey === "name" ? a.name : sortKey === "pop" ? (a.pop ?? -Infinity) : sortKey === "sen" ? a.sen : a.rep;
      let bv: number | string = sortKey === "name" ? b.name : sortKey === "pop" ? (b.pop ?? -Infinity) : sortKey === "sen" ? b.sen : b.rep;
      if (typeof av === "string") return av.localeCompare(bv as string, "es") * sortDir;
      return ((av as number) - (bv as number)) * sortDir;
    });
  }, [filterType, sortKey, sortDir, search]);

  const totalPop = rows.reduce((s, d) => s + (d.pop ?? 0), 0);
  const totalSen = rows.reduce((s, d) => s + d.sen, 0);
  const totalRep = rows.reduce((s, d) => s + d.rep, 0);

  const SortBtn = ({ k, label }: { k: SortKey; label: string }) => (
    <button onClick={() => toggleSort(k)} className="flex items-center gap-1 text-left hover:text-foreground transition-colors" data-testid={`sort-${k}`}>
      {label}
      <ArrowUpDown className="h-3 w-3 opacity-50" />
    </button>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground mb-1">Provincias y Circunscripciones</h2>
        <p className="text-sm text-muted-foreground">Distribución territorial de Costa Estrella con datos de población y representación legislativa.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Población total", value: "42.907.018" },
          { label: "Entidades", value: rows.length.toString() },
          { label: "Escaños senado", value: "100" },
          { label: "Escaños cámara", value: "255" },
        ].map(c => (
          <div key={c.label} className="bg-card border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">{c.label}</p>
            <p className="text-xl font-bold text-foreground">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar provincia o capital..."
            data-testid="search-territorio"
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value as TerritoryType | "all")}
          data-testid="filter-type"
          className="text-sm bg-background border border-border rounded-lg px-3 py-1.5 focus:outline-none"
        >
          <option value="all">Todas las entidades</option>
          <option value="prov">Provincias</option>
          <option value="dc">Distrito Capital</option>
          <option value="circ">Circunscripciones</option>
          <option value="special">Especiales</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-muted/50">
              <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground"><SortBtn k="name" label="Provincia / Circunscripción" /></th>
              <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">Capital</th>
              <th className="text-left px-3 py-2.5 text-xs font-medium text-muted-foreground">Tipo</th>
              <th className="text-right px-3 py-2.5 text-xs font-medium text-muted-foreground"><SortBtn k="pop" label="Población" /></th>
              <th className="px-3 py-2.5 text-xs font-medium text-muted-foreground">Rel. Pob.</th>
              <th className="text-right px-3 py-2.5 text-xs font-medium text-muted-foreground"><SortBtn k="sen" label="Sen." /></th>
              <th className="text-right px-3 py-2.5 text-xs font-medium text-muted-foreground"><SortBtn k="rep" label="Rep." /></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d, i) => {
              const barW = d.pop ? Math.round(d.pop / MAX_POP * 100) : 0;
              return (
                <motion.tr
                  key={d.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="border-t border-border hover:bg-muted/30 transition-colors"
                  data-testid={`row-territory-${i}`}
                >
                  <td className="px-3 py-2.5 font-medium text-foreground">{d.name}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{d.cap}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[d.type]}`}>
                      {TYPE_LABEL[d.type]}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right text-foreground tabular-nums">{fmt(d.pop)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-border rounded-full min-w-12">
                        <div className="h-full rounded-full bg-primary/60" style={{ width: `${barW}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-foreground">{d.sen}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-foreground">{d.rep}</td>
                </motion.tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border bg-muted/50">
              <td colSpan={3} className="px-3 py-2.5 text-xs font-semibold text-foreground">Totales ({rows.length} entidades)</td>
              <td className="px-3 py-2.5 text-right text-xs font-semibold text-foreground tabular-nums">{fmt(totalPop)}</td>
              <td />
              <td className="px-3 py-2.5 text-right text-xs font-semibold text-foreground tabular-nums">{totalSen}</td>
              <td className="px-3 py-2.5 text-right text-xs font-semibold text-foreground tabular-nums">{totalRep}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
