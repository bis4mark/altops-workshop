import { ArrowDown, ArrowUp } from "lucide-react";
import { Pill } from "./ui/widgets";

const stockTone = (qty, reorder) =>
  qty <= reorder ? "alert" : qty <= reorder * 1.35 ? "warn" : "ok";
const stockText = (qty, reorder) =>
  qty <= reorder ? "Low stock" : qty <= reorder * 1.35 ? "Order soon" : "In stock";

function SortHead({ col, label, sort, setSort, className = "" }) {
  const on = sort.col === col;
  return (
    <th
      role="columnheader"
      tabIndex={0}
      aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
      onClick={() => setSort({ col, dir: on && sort.dir === "asc" ? "desc" : "asc" })}
      onKeyDown={(e) => e.key === "Enter" && setSort({ col, dir: on && sort.dir === "asc" ? "desc" : "asc" })}
      className={`cursor-pointer select-none px-3 py-2 text-left label hover:text-ink ${className}`}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {on && (sort.dir === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
      </span>
    </th>
  );
}

export default function LumberTable({ rows, sort, setSort, q, onRemove, onSetBf }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" aria-label="Lumber inventory">
        <thead className="bg-raise/50">
          <tr>
            <SortHead col="species" label="Species" sort={sort} setSort={setSort} />
            <SortHead col="thickness" label="Thick." sort={sort} setSort={setSort} />
            <SortHead col="drying" label="Drying" sort={sort} setSort={setSort} />
            <th
              role="columnheader"
              tabIndex={0}
              aria-sort={sort.col === "bf" ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
              title="Board feet on hand — 1 bf = 1 ft × 1 ft × 1 inch thick"
              onClick={() => setSort({ col: "bf", dir: sort.col === "bf" && sort.dir === "asc" ? "desc" : "asc" })}
              onKeyDown={(e) => e.key === "Enter" && setSort({ col: "bf", dir: sort.col === "bf" && sort.dir === "asc" ? "desc" : "asc" })}
              className="cursor-pointer select-none px-3 py-2 text-left label hover:text-ink"
            >
              <span className="inline-flex items-center gap-1">
                Board ft (bf)
                {sort.col === "bf" && (sort.dir === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
                <span className="text-[9px] text-mute/70 font-normal normal-case tracking-normal">ⓘ</span>
              </span>
            </th>
            <th className="px-3 py-2 text-left label">Status</th>
            <th className="px-3 py-2 text-left label"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-edge hover:bg-raise/40">
              <td className="px-3 py-2 font-medium text-ink">{r.species}</td>
              <td className="px-3 py-2 font-mono text-mute">{r.thickness}</td>
              <td className="px-3 py-2 text-mute">{r.drying}</td>
              <td className="px-3 py-2">
                <input
                  type="number"
                  value={r.bf}
                  aria-label={`Board feet for ${r.species}`}
                  onChange={(e) => onSetBf(r, +e.target.value)}
                  className="w-20 rounded border border-edge bg-paper px-1.5 py-0.5 font-mono text-sm focus-visible:border-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
                />
                <span className="ml-1 text-xs text-mute">/ {r.reorder}</span>
              </td>
              <td className="px-3 py-2">
                <Pill tone={stockTone(r.bf, r.reorder)}>{stockText(r.bf, r.reorder)}</Pill>
              </td>
              <td className="px-3 py-2">
                <button
                  onClick={() => onRemove(r)}
                  aria-label={`Remove ${r.species} ${r.thickness}`}
                  className="rounded px-1.5 py-0.5 text-xs text-mute transition-colors hover:bg-alert/10 hover:text-alert"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={6} className="px-3 py-8 text-center text-sm text-mute">Nothing matches "{q}".</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
