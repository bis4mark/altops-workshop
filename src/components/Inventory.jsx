import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { loadCollection, persistItem, removeItem } from "../lib/storage";
import LumberTable from "./LumberTable";
import ConsumableCard from "./ConsumableCard";

export default function Inventory({ pushToast }) {
  const [lumber, setLumber] = useState([]);
  const [cons, setCons] = useState([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ col: "species", dir: "asc" });

  useEffect(() => {
    loadCollection("wlumber_").then(setLumber);
    loadCollection("wcons_").then(setCons);
  }, []);

  const onSetBf = (row, bf) => {
    const next = { ...row, bf: Math.max(0, bf) };
    setLumber((l) => l.map((x) => (x.id === row.id ? next : x)));
    persistItem("wlumber_", next);
  };
  const onSetQty = (row, qty) => {
    const next = { ...row, qty: Math.max(0, qty) };
    setCons((c) => c.map((x) => (x.id === row.id ? next : x)));
    persistItem("wcons_", next);
  };
  const removeLumber = (row) => {
    setLumber((l) => l.filter((x) => x.id !== row.id));
    removeItem("wlumber_", row.id);
    pushToast?.(`${row.species} ${row.thickness} removed`, {
      label: "Undo",
      onClick: () => { persistItem("wlumber_", row); setLumber((l) => [row, ...l]); },
    });
  };
  const removeCons = (row) => {
    setCons((c) => c.filter((x) => x.id !== row.id));
    removeItem("wcons_", row.id);
    pushToast?.(`${row.name} removed`, {
      label: "Undo",
      onClick: () => { persistItem("wcons_", row); setCons((c) => [row, ...c]); },
    });
  };

  const rows = useMemo(() => {
    const f = lumber.filter((r) =>
      (r.species + r.thickness + r.drying).toLowerCase().includes(q.trim().toLowerCase()),
    );
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...f].sort((a, b) => {
      const va = a[sort.col], vb = b[sort.col];
      return (typeof va === "number" ? va - vb : String(va).localeCompare(String(vb))) * dir;
    });
  }, [lumber, q, sort]);

  return (
    <div className="flex flex-col gap-4 p-4 lg:px-6">
      <div className="card">
        <div className="flex items-center gap-2 border-b border-edge px-3 py-2">
          <Search size={14} className="text-mute" />
          <input
            aria-label="Filter lumber by species, thickness or drying"
            className="w-full bg-transparent text-sm outline-none placeholder:text-mute"
            placeholder="Filter species, thickness, drying…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <LumberTable rows={rows} sort={sort} setSort={setSort} q={q} onRemove={removeLumber} onSetBf={onSetBf} />
      </div>
      <div>
        <span className="label">Consumables & hardware</span>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cons.map((c) => (
            <ConsumableCard key={c.id} c={c} onRemove={removeCons} onSetQty={onSetQty} />
          ))}
        </div>
      </div>
    </div>
  );
}
