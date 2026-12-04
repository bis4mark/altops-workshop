import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import PageEnter, { PageItem } from "./ui/PageEnter";
import { loadCollection, persistItem, removeItem } from "../lib/storage";
import { Skeleton } from "./ui/widgets";
import PageHeader from "./ui/PageHeader";
import LumberTable from "./LumberTable";
import ConsumableCard from "./ConsumableCard";

export default function Inventory({ pushToast }) {
  const [lumber, setLumber] = useState([]);
  const [cons, setCons] = useState([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ col: "species", dir: "asc" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([loadCollection("wlumber_"), loadCollection("wcons_")]).then(
      ([lData, cData]) => {
        setLumber(lData);
        setCons(cData);
        setLoading(false);
      }
    );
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

  if (loading) {
    return (
      <div className="flex flex-col gap-4 p-4 lg:px-6">
        <div className="card">
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full rounded-md" />
            ))}
          </div>
        </div>
        <div>
          <Skeleton className="h-4 w-40 rounded" />
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader eyebrow="MATERIALS & SUPPLIES" title="Lumber & Hardware" />
      <div className="flex items-center gap-2 px-4 pb-3 lg:px-6">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-edge bg-paper px-3 py-2">
          <Search size={14} className="shrink-0 text-mute" />
          <input
            aria-label="Filter lumber by species, thickness or drying"
            className="w-full bg-transparent text-sm outline-none placeholder:text-mute"
            placeholder="Search stock…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <button className="shrink-0 flex items-center gap-1.5 rounded-lg bg-signal px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 focus-visible:ring-offset-2">
          + Add stock
        </button>
      </div>
      <PageEnter className="flex flex-col gap-4 px-4 pb-6 lg:px-6">
      <PageItem><div className="card">
        <LumberTable rows={rows} sort={sort} setSort={setSort} q={q} onRemove={removeLumber} onSetBf={onSetBf} />
      </div></PageItem>
      <PageItem><div>
        <span className="label">Consumables & hardware</span>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cons.map((c) => (
            <ConsumableCard key={c.id} c={c} onRemove={removeCons} onSetQty={onSetQty} />
          ))}
        </div>
      </div></PageItem>
      </PageEnter>
    </div>
  );
}
