import { useEffect, useState } from "react";
import PageEnter, { PageItem } from "./ui/PageEnter";
import PageHeader from "./ui/PageHeader";
import { CalendarClock, Clock, Play, Printer, Square } from "lucide-react";
import { Empty, Skeleton } from "./ui/widgets";
import { MACHINES } from "../lib/constants";
import { flag, loadCollection, persistItem, removeItem } from "../lib/storage";
import { rid } from "../lib/format";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = ["08:00", "10:00", "12:00", "14:00", "16:00"];

export default function Schedule({ jobs, pushToast }) {
  const [cards, setCards] = useState([]);
  const [running, setRunning] = useState(flag.get("clockedInAt") || null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 10_000); // tick every 10s
    return () => clearInterval(id);
  }, [running]);
  const [job, setJob] = useState("");
  const [res, setRes] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCollection("wtc_").then((c) => {
      setCards(c.sort((a, b) => b.out - a.out));
      setRes(JSON.parse(flag.get("machineRes") || "{}"));
      setLoading(false);
    });
  }, []);

  const clockIn = () => {
    const t = String(Date.now());
    flag.set("clockedInAt", t);
    flag.set("clockedJob", job);
    setRunning(t);
  };
  const clockOut = () => {
    const start = +running;
    const card = { id: rid("tc"), job: flag.get("clockedJob") || "General shop", in: start, out: Date.now() };
    persistItem("wtc_", card);
    setCards((c) => [card, ...c]);
    flag.set("clockedInAt", "");
    setRunning(null);
  };
  const clear = (id) => {
    const removed = cards.find((x) => x.id === id);
    removeItem("wtc_", id);
    setCards((c) => c.filter((x) => x.id !== id));
    if (removed) {
      pushToast?.("Time card removed", {
        label: "Undo",
        onClick: () => {
          persistItem("wtc_", removed);
          setCards((c) => [removed, ...c]);
        },
      });
    }
  };

  const toggle = (m, d, h) => {
    const key = `${m}|${d}|${h}`;
    const next = { ...res, [key]: !res[key] };
    if (!next[key]) delete next[key];
    setRes(next);
    flag.set("machineRes", JSON.stringify(next));
  };

  const hrs = (ms) => (ms / 3_600_000).toFixed(1);
  const fmt = (ms) => new Date(ms).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

  // Weekly total: sum card durations in current Mon–Sat window
  const weekStart = (() => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); })();
  const weekMs = cards.filter((c) => c.out >= weekStart).reduce((sum, c) => sum + (c.out - c.in), 0);
  const weekHrsLabel = weekMs > 0 ? `${Math.floor(weekMs / 3_600_000)}h ${Math.round((weekMs % 3_600_000) / 60_000)}m this week` : null;

  // Machine utilisation: booked slots out of total (5 hours × 6 days = 30) per machine
  const TOTAL_SLOTS = HOURS.length * DAYS.length;
  const machineUtil = Object.fromEntries(
    MACHINES.map((m) => [m.key, DAYS.reduce((n, d) => n + HOURS.filter((h) => res[`${m.key}|${d}|${h}`]).length, 0)])
  );

  const weekNum = Math.ceil((new Date() - new Date(new Date().getFullYear(), 0, 1)) / 604800000);
  const eyebrow = `WEEK ${String(weekNum).padStart(2, "0")} · ${cards.length} ${cards.length === 1 ? "CRAFTSPERSON" : "CRAFTSPEOPLE"}`;

  if (loading) {
    return (
      <div className="flex flex-col">
        <PageHeader eyebrow="WEEK --" title="Labor & Schedule" />
        <div className="grid grid-cols-1 gap-3 px-4 pb-6 lg:grid-cols-2 lg:px-6">
          {[0, 1].map((i) => (
            <div key={i} className="card p-4 space-y-3">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const isEmpty = cards.length === 0 && !running && Object.keys(res).length === 0;

  if (isEmpty) {
    return (
      <div className="flex flex-col">
        <PageHeader eyebrow={eyebrow} title="Labor & Schedule" />
        <div className="flex flex-1 items-center justify-center p-10">
          <Empty
            icon={CalendarClock}
            title="Workshop schedule is clear"
            hint="Clock in to log shop hours or tap a time slot to reserve a machine for the week."
            action="Clock in"
            onAction={clockIn}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader eyebrow={eyebrow} title="Labor & Schedule">
        <button
          onClick={() => window.print()}
          className="no-print mt-1 flex items-center gap-1.5 text-xs font-semibold text-mute hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50 rounded"
          title="Print the week's machinery reservations"
        >
          <Printer size={12} /> Print week
        </button>
      </PageHeader>
      <PageEnter className="grid grid-cols-1 gap-3 px-4 pb-6 lg:grid-cols-2 lg:px-6">
      <PageItem><div className="card p-4">
        <div className="flex items-baseline justify-between">
          <span className="label">Clock-in / time card</span>
          {weekHrsLabel && <span className="font-mono text-[11px] font-bold text-clear">{weekHrsLabel}</span>}
        </div>
        {running ? (
          <div className="mt-3">
            <div className="font-mono text-3xl font-bold text-amber">
              {hrs(now - +running)}h
            </div>
            <p className="mt-1 text-xs text-mute">Running since {fmt(+running)} · {flag.get("clockedJob") || "General shop"}</p>
            <button onClick={clockOut} className="btn btn-amber mt-3"><Square size={14} /> Clock out</button>
          </div>
        ) : (
          <div className="mt-3">
            <select value={job} onChange={(e) => setJob(e.target.value)} aria-label="Select job to clock into" className="field">
              <option value="">General shop time</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.title || j.id}>{j.title || "Untitled"}</option>
              ))}
            </select>
            <button onClick={clockIn} className="btn btn-amber mt-3"><Play size={14} /> Clock in</button>
          </div>
        )}
        <ul className="mt-4 divide-y divide-line">
          {cards.length === 0 && <li className="py-2"><Empty icon={Clock} title="No shifts logged yet" hint="Clock in to start tracking shop hours." /></li>}
          {cards.slice(0, 6).map((c) => (
            <li key={c.id} className="flex items-center gap-2 py-2 text-sm">
              <Clock size={13} className="text-mute" />
              <span className="min-w-0 flex-1 truncate text-ink">{c.job}</span>
              <span className="font-mono text-xs text-mute">{hrs(c.out - c.in)}h</span>
              <button onClick={() => clear(c.id)} aria-label="Remove shift entry" className="text-xs text-mute hover:text-alert">✕</button>
            </li>
          ))}
        </ul>
      </div></PageItem>

      <PageItem><div className="card p-4">
        <span className="label">Machinery reservations</span>
        <div className="mt-3 space-y-4">
          {MACHINES.map((m) => (
            <div key={m.key}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">{m.label}</span>
                <span className="font-mono text-[10px] text-mute">{Math.round((machineUtil[m.key] / TOTAL_SLOTS) * 100)}%</span>
              </div>
              <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-edge">
                <div className="h-full rounded-full bg-clear transition-all" style={{ width: `${Math.round((machineUtil[m.key] / TOTAL_SLOTS) * 100)}%` }} />
              </div>
              <div className="overflow-x-auto">
                <table className="text-[11px]" aria-label={`${m.label} reservations`}>
                  <thead>
                    <tr><th className="w-10" />{DAYS.map((d) => <th key={d} className="px-1 py-0.5 font-mono text-mute">{d}</th>)}</tr>
                  </thead>
                  <tbody>
                    {HOURS.map((h) => (
                      <tr key={h}>
                        <td className="pr-1 font-mono text-mute">{h}</td>
                        {DAYS.map((d) => {
                          const on = res[`${m.key}|${d}|${h}`];
                          return (
                            <td key={d} className="p-0.5">
                              <button
                                onClick={() => toggle(m.key, d, h)}
                                aria-label={`${m.label} ${d} ${h} — ${on ? "reserved, click to free" : "free, click to reserve"}`}
                                aria-pressed={!!on}
                                className={`h-5 w-9 rounded transition-colors active:scale-[0.9] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/70 ${on ? "bg-amber hover:brightness-110" : "bg-raise hover:bg-edge/60"}`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div></PageItem>
      </PageEnter>
    </div>
  );
}
