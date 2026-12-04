import { useState } from "react";
import PageEnter from "./ui/PageEnter";
import { ChevronRight, GripVertical } from "lucide-react";
import WoodBadge from "./ui/WoodBadge";
import { Bar, Countdown, Empty } from "./ui/widgets";
import { STAGES, STAGE_KEYS, stageProgress } from "../lib/constants";
import { daysUntil, jobCode } from "../lib/format";
import { Hammer } from "lucide-react";

function PipelineCard({ job, onOpen, onDragStart, onAdvance }) {
  const idx = STAGE_KEYS.indexOf(job.stage);
  const nextStage = idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1] : null;

  return (
    <article
      draggable
      tabIndex={0}
      role="button"
      aria-label={`Open job ${jobCode(job)}`}
      onDragStart={(e) => onDragStart(e, job)}
      onClick={() => onOpen(job)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(job)}
      className="group card cursor-grab p-3 transition-colors hover:border-edge-2 active:cursor-grabbing"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold text-mute">{jobCode(job)}</span>
        <GripVertical size={13} className="text-mute" />
      </div>
      <div className="mt-1 flex items-center gap-2">
        <WoodBadge species={job.species} />
        <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{job.title || "Untitled job"}</h3>
      </div>
      <p className="mt-0.5 truncate text-xs text-mute">{job.client || "No client"}</p>
      <div className="mt-2.5">
        <Bar pct={stageProgress(job.stage)} />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wide text-mute">{job.type}</span>
        <Countdown days={daysUntil(job.due)} />
      </div>
      {nextStage && (
        <button
          onClick={(e) => { e.stopPropagation(); onAdvance(job.id, nextStage.key); }}
          aria-label={`Advance ${job.title || "job"} to ${nextStage.label}`}
          className="mt-2 flex w-full items-center justify-end gap-1 text-[11px] font-semibold text-signal opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/50 rounded"
        >
          → {nextStage.label} <ChevronRight size={11} />
        </button>
      )}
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

  if (jobs.length === 0) {
    return (
      <div className="p-4 lg:px-6">
        <Empty icon={Hammer} title="No commissions yet" hint="Log a build and it moves through the shop from deposit to delivery here." action="Log new commission" onAction={onNewJob} />
      </div>
    );
  }

  return (
    <PageEnter className="flex gap-3 overflow-x-auto p-4 lg:px-6">
      {STAGES.map((s) => {
        const col = jobs
          .filter((j) => (STAGE_KEYS.includes(j.stage) ? j.stage : "deposit") === s.key)
          .sort((a, b) => (daysUntil(a.due) ?? 999) - (daysUntil(b.due) ?? 999));
        return (
          <section
            key={s.key}
            onDragOver={(e) => { e.preventDefault(); setOver(s.key); }}
            onDrop={() => drop(s.key)}
            className={`flex w-[280px] shrink-0 flex-col rounded-lg border bg-raise/40 ${
              over === s.key ? "border-dashed border-signal bg-signal/5" : "border-edge"
            }`}
          >
            <header className="flex items-center justify-between border-b border-edge px-3 py-2">
              <span className="label">{s.label}</span>
              <span className="font-mono text-[11px] font-semibold text-mute">{col.length}</span>
            </header>
            <div className="flex min-h-[120px] flex-col gap-2 p-2">
              {col.length === 0 ? (
                <p className={`px-2 py-6 text-center text-xs font-semibold ${over === s.key ? "text-signal" : "text-mute"}`}>
                  {over === s.key ? "Drop job here" : "No jobs yet"}
                </p>
              ) : (
                col.map((j) => <PipelineCard key={j.id} job={j} onOpen={onOpen} onDragStart={onDragStart} onAdvance={onStage} />)
              )}
            </div>
          </section>
        );
      })}
    </PageEnter>
  );
}
