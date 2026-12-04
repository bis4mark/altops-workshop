import { useState } from "react";
import PageEnter, { PageItem } from "./ui/PageEnter";
import PageHeader from "./ui/PageHeader";
import { GripVertical, Hammer, ImageIcon, Plus } from "lucide-react";
import WoodBadge from "./ui/WoodBadge";
import { Bar, Countdown, Empty } from "./ui/widgets";
import { STAGES, STAGE_KEYS, stageProgress } from "../lib/constants";
import { daysUntil, jobCode } from "../lib/format";

function PipelineCard({ job, onOpen, onDragStart, onAdvance }) {
  const pct = stageProgress(job.stage);
  const thumb = job.photos?.[0];

  return (
    <article
      draggable
      tabIndex={0}
      role="button"
      aria-label={`Open job ${jobCode(job)}`}
      onDragStart={(e) => onDragStart(e, job)}
      onClick={() => onOpen(job)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(job)}
      className="group card cursor-grab overflow-hidden transition-colors hover:border-edge-2 active:cursor-grabbing"
    >
      {thumb && (
        <div className="aspect-[3/1] w-full overflow-hidden bg-raise">
          <img src={thumb} alt="" className="h-full w-full object-cover" />
        </div>
      )}
      <div className={`p-3 ${thumb ? "pt-2.5" : ""}`}>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold text-mute">{jobCode(job)}</span>
        <GripVertical size={13} className="text-mute" />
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
        <Countdown days={daysUntil(job.due)} />
      </div>
      </div>
    </article>
  );
}

export default function Pipeline({ jobs, onOpen, onStage, onNewJob }) {
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);

  const onDragStart = (e, job) => {
    setDragId(job.id);
    e.dataTransfer.effectAllowed = "move";
  };
  const drop = (stage) => {
    if (dragId) onStage(dragId, stage);
    setDragId(null);
    setOver(null);
  };

  const activeCount = jobs.filter((j) => j.stage !== "delivery").length;

  if (jobs.length === 0) {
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
      <PageHeader eyebrow="PRODUCTION BOARD" title="Job Pipeline" action="New commission" onAction={onNewJob} />
      <div className="flex items-center justify-between px-4 pb-3 lg:px-6">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-mute/70">
          06 Production stages
        </span>
        <span className="font-mono text-[11px] text-mute">{activeCount} active jobs</span>
      </div>

      {/* scroll-hint fade is visible only on mobile (lg:hidden) */}
      <div className="relative lg:hidden">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-canvas to-transparent" />
      </div>
      <PageEnter className="flex gap-3 overflow-x-auto scroll-smooth px-4 pb-6 lg:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {STAGES.map((s, si) => {
          const col = jobs
            .filter((j) => (STAGE_KEYS.includes(j.stage) ? j.stage : "deposit") === s.key)
            .sort((a, b) => (daysUntil(a.due) ?? 999) - (daysUntil(b.due) ?? 999));
          const stageNum = String(si).padStart(2, "0");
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
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-signal/70">
                    Stage {stageNum}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ink">{s.label}</p>
                </div>
                <span className="mt-0.5 font-mono text-[11px] font-bold text-mute">{col.length}</span>
              </header>
              <div className="flex min-h-[120px] flex-1 flex-col gap-2 p-2">
                {col.length === 0 ? (
                  <p className={`px-2 py-6 text-center text-xs font-semibold ${over === s.key ? "text-signal" : "text-mute"}`}>
                    {over === s.key ? "Drop job here" : "No jobs yet"}
                  </p>
                ) : (
                  col.map((j) => <PipelineCard key={j.id} job={j} onOpen={onOpen} onDragStart={onDragStart} onAdvance={onStage} />)
                )}
              </div>
              <button
                onClick={onNewJob}
                className="flex items-center justify-center gap-1.5 border-t border-edge py-2.5 text-xs font-semibold text-mute hover:bg-raise/60 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50 rounded-b-xl"
              >
                <Plus size={12} />
                Add job
              </button>
            </section></PageItem>
          );
        })}
      </PageEnter>
    </div>
  );
}
