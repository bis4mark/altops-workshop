import { useEffect, useRef, useState } from "react";
import PageEnter, { PageItem } from "./ui/PageEnter";
import PageHeader from "./ui/PageHeader";
import { Archive, GripVertical, Hammer, Plus, Search, X } from "lucide-react";
import WoodBadge from "./ui/WoodBadge";
import { Bar, Countdown, Empty } from "./ui/widgets";
import { STAGES, STAGE_KEYS, stageProgress } from "../lib/constants";
import { amountPaid, daysUntil, jobCode, money } from "../lib/format";

/* ── Confetti burst — pure CSS, no extra package ── */
function ConfettiBurst({ onDone }) {
  const DOTS = 18;
  useEffect(() => {
    const t = setTimeout(onDone, 1200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="pointer-events-none fixed inset-0 z-[200] overflow-hidden" aria-hidden="true">
      {Array.from({ length: DOTS }).map((_, i) => {
        const angle = (360 / DOTS) * i;
        const dist = 80 + Math.random() * 60;
        const dx = Math.cos((angle * Math.PI) / 180) * dist;
        const dy = Math.sin((angle * Math.PI) / 180) * dist - 60;
        const colors = ["#d97706", "#0d9488", "#f59e0b", "#10b981", "#fbbf24"];
        const color = colors[i % colors.length];
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "40%",
              width: 8,
              height: 8,
              borderRadius: i % 3 === 0 ? "50%" : 2,
              background: color,
              transform: "translate(-50%,-50%)",
              animation: `confetti-fly 1s ease-out forwards`,
              animationDelay: `${i * 18}ms`,
              "--dx": `${dx}px`,
              "--dy": `${dy}px`,
            }}
          />
        );
      })}
      <style>{`
        @keyframes confetti-fly {
          0%   { transform: translate(-50%,-50%) scale(1); opacity: 1; }
          100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.4); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function QuickPay({ job, onPay }) {
  const [amt, setAmt] = useState("");
  const [flash, setFlash] = useState(false);
  const price = +job.price || 0;
  const paid = amountPaid(job);
  const due = Math.max(0, price - paid);

  if (due <= 0) return <p className="mt-2 text-[11px] font-semibold text-clear">Fully paid</p>;

  if (flash) {
    return (
      <p className="mt-2 animate-pulse text-[11px] font-semibold text-clear">Payment recorded ✓</p>
    );
  }

  return (
    <form
      className="mt-2 flex gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (+amt > 0) {
          onPay(job.id, amt);
          setAmt("");
          setFlash(true);
          setTimeout(() => setFlash(false), 2200);
        }
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        type="number"
        min="0.01"
        max={due}
        step="0.01"
        value={amt}
        aria-label={`Payment amount — ${money(due)} due`}
        onChange={(e) => setAmt(e.target.value)}
        placeholder={`${money(due)} due`}
        className="min-w-0 flex-1 rounded border border-edge bg-paper px-2 py-1 font-mono text-[11px] focus-visible:border-signal focus-visible:outline-none"
      />
      <button type="submit" disabled={!amt} className="btn !py-1 !text-[11px] disabled:opacity-40">Pay</button>
    </form>
  );
}

function PipelineCard({ job, onOpen, onDragStart, onArchive, onPay, onDue, isDragging }) {
  const pct = stageProgress(job.stage);
  const thumb = job.photos?.[0];
  const isDelivery = job.stage === "delivery";
  const [editingDue, setEditingDue] = useState(false);

  return (
    <article
      draggable
      tabIndex={0}
      role="button"
      aria-label={`Open job ${jobCode(job)}`}
      onDragStart={(e) => onDragStart(e, job)}
      onClick={() => onOpen(job)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(job)}
      className={`group card cursor-grab overflow-hidden transition-colors hover:border-edge-2 active:cursor-grabbing`}
      style={isDragging ? { opacity: 0.55, boxShadow: "0 0 0 2px var(--color-signal), 0 8px 24px rgba(217,119,6,0.35)", transform: "rotate(1.5deg) scale(1.03)", cursor: "grabbing" } : undefined}
    >
      {thumb && (
        <div className="aspect-[3/1] w-full overflow-hidden bg-raise">
          <img src={thumb} alt="" className="h-full w-full object-cover" />
        </div>
      )}
      <div className={`p-3 ${thumb ? "pt-2.5" : ""}`}>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-mute">{jobCode(job)}</span>
          {isDelivery ? (
            <button
              onClick={(e) => { e.stopPropagation(); onArchive(job.id); }}
              aria-label={`Archive ${job.title || "job"}`}
              className="rounded p-0.5 text-mute hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50"
            >
              <Archive size={12} />
            </button>
          ) : (
            <GripVertical size={13} className="text-mute" />
          )}
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <WoodBadge species={job.species} />
          <span className="text-[11px] font-semibold text-mute">{job.species}</span>
        </div>
        <h3 className="mt-1 truncate text-sm font-semibold text-ink">{job.title || "Untitled job"}</h3>
        <p className="mt-0.5 truncate text-xs text-mute">{job.client || "No client"}</p>
        <div className="mt-2.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-mute">Progress</span>
            <span className="font-mono text-[9px] font-semibold text-mute">{pct}%</span>
          </div>
          <Bar pct={pct} />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wide text-mute">{job.type}</span>
          {editingDue ? (
            <input
              type="date"
              autoFocus
              defaultValue={job.due || ""}
              aria-label="Edit delivery deadline"
              className="rounded border border-signal bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink focus-visible:outline-none"
              onClick={(e) => e.stopPropagation()}
              onBlur={(e) => { onDue(job.id, e.target.value); setEditingDue(false); }}
              onKeyDown={(e) => { if (e.key === "Escape") setEditingDue(false); if (e.key === "Enter") { onDue(job.id, e.target.value); setEditingDue(false); } e.stopPropagation(); }}
            />
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); setEditingDue(true); }}
              title="Click to edit deadline"
              className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50 rounded"
            >
              <Countdown days={daysUntil(job.due)} />
            </button>
          )}
        </div>
        {isDelivery && onPay && <QuickPay job={job} onPay={onPay} />}
      </div>
    </article>
  );
}

export default function Pipeline({ jobs, onOpen, onStage, onNewJob, onArchive, onPay, onDue }) {
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);
  const [q, setQ] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [burst, setBurst] = useState(false);
  const searchRef = useRef(null);

  const onDragStart = (e, job) => {
    setDragId(job.id);
    e.dataTransfer.effectAllowed = "move";
  };
  const drop = (stage) => {
    if (dragId) {
      const wasDelivery = jobs.find((j) => j.id === dragId)?.stage !== "delivery" && stage === "delivery";
      onStage(dragId, stage);
      if (wasDelivery) setBurst(true);
    }
    setDragId(null);
    setOver(null);
  };

  // Filter: archived toggle + search
  const visible = jobs.filter((j) => {
    if (showArchived) return !!j.archived;
    if (j.archived) return false;
    if (!q.trim()) return true;
    const hay = `${j.title} ${j.client} ${j.species}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });

  const activeCount = visible.filter((j) => j.stage !== "delivery").length;
  const archivedCount = jobs.filter((j) => j.archived).length;

  if (jobs.filter((j) => !j.archived).length === 0 && !showArchived) {
    return (
      <div className="flex flex-col">
        <PageHeader eyebrow="PRODUCTION BOARD" title="Job Pipeline" action="New commission" onAction={onNewJob} />
        <div className="p-4 lg:px-6">
          <Empty icon={Hammer} title="No commissions yet" hint="Log a build and it moves through the shop from deposit to delivery here." action="Log new commission" onAction={onNewJob} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {burst && <ConfettiBurst onDone={() => setBurst(false)} />}
      <PageHeader eyebrow="PRODUCTION BOARD" title="Job Pipeline" action="New commission" onAction={onNewJob} />

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-2 px-4 pb-3 lg:px-6">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-edge bg-paper px-3 py-1.5 min-w-[160px]">
          <Search size={13} className="shrink-0 text-mute" />
          <input
            ref={searchRef}
            aria-label="Search jobs by title, client or species"
            className="w-full bg-transparent text-sm outline-none placeholder:text-mute"
            placeholder="Search jobs…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="Clear search" className="text-mute hover:text-ink">
              <X size={12} />
            </button>
          )}
        </div>
        {archivedCount > 0 && (
          <button
            onClick={() => setShowArchived((v) => !v)}
            className={`btn !py-1.5 !text-xs gap-1.5 ${showArchived ? "btn-amber" : ""}`}
          >
            <Archive size={12} />
            {showArchived ? "Back to active" : `Archived (${archivedCount})`}
          </button>
        )}
        <span className="font-mono text-[11px] text-mute ml-auto">{activeCount} active</span>
      </div>

      {/* Mobile scroll hint */}
      <div className="relative lg:hidden">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-canvas to-transparent" />
      </div>

      <PageEnter className="flex gap-3 overflow-x-auto scroll-smooth px-4 pb-6 lg:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {STAGES.map((s, si) => {
          const col = visible
            .filter((j) => (STAGE_KEYS.includes(j.stage) ? j.stage : "deposit") === s.key)
            .sort((a, b) => (daysUntil(a.due) ?? 999) - (daysUntil(b.due) ?? 999));
          const stageNum = String(si).padStart(2, "0");
          const overdueCount = col.filter((j) => daysUntil(j.due) !== null && daysUntil(j.due) < 0 && j.stage !== "delivery").length;
          return (
            <PageItem key={s.key}><section
              onDragOver={(e) => { e.preventDefault(); setOver(s.key); }}
              onDragLeave={() => setOver(null)}
              onDrop={() => drop(s.key)}
              className={`flex w-[280px] shrink-0 flex-col rounded-xl border bg-raise/40 ${
                over === s.key ? "border-dashed border-signal bg-signal/5" : "border-edge"
              }`}
            >
              <header className="flex items-start justify-between border-b border-edge px-3 pb-2 pt-3">
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-signal/70">Stage {stageNum}</p>
                  <p className="mt-0.5 text-sm font-semibold text-ink">{s.label}</p>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  {overdueCount > 0 && (
                    <span className="rounded-full bg-alert px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">{overdueCount}</span>
                  )}
                  <span className="font-mono text-[11px] font-bold text-mute">{col.length}</span>
                </div>
              </header>
              <div className="flex min-h-[120px] flex-1 flex-col gap-2 p-2">
                {col.length === 0 ? (
                  <p className={`px-2 py-6 text-center text-xs font-semibold ${over === s.key ? "text-signal" : "text-mute"}`}>
                    {over === s.key ? "Drop job here" : q ? "No matches" : "No jobs yet"}
                  </p>
                ) : (
                  col.map((j) => (
                    <PipelineCard
                      key={j.id}
                      job={j}
                      onOpen={onOpen}
                      onDragStart={onDragStart}
                      onArchive={onArchive}
                      onPay={onPay}
                      onDue={onDue}
                      isDragging={dragId === j.id}
                    />
                  ))
                )}
              </div>
              {!showArchived && (
                <button
                  onClick={onNewJob}
                  className="flex items-center justify-center gap-1.5 border-t border-edge py-2.5 text-xs font-semibold text-mute hover:bg-raise/60 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50 rounded-b-xl"
                >
                  <Plus size={12} /> Add job
                </button>
              )}
            </section></PageItem>
          );
        })}
      </PageEnter>
    </div>
  );
}
