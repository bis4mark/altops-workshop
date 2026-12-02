import { useState } from "react";
import { GripVertical } from "lucide-react";
import WoodBadge from "./ui/WoodBadge";
import { Bar, Countdown, Empty } from "./ui/widgets";
import { STAGES, STAGE_KEYS, stageProgress } from "../lib/constants";
import { daysUntil, jobCode } from "../lib/format";
import { Hammer } from "lucide-react";

function PipelineCard({ job, onOpen, onDragStart }) {
  return (
    <article
      draggable
      onDragStart={(e) => onDragStart(e, job)}
      onClick={() => onOpen(job)}
      className="bg-panel border border-edge shadow-sm rounded-xl cursor-grab p-3 transition-all hover:border-signal/50 active:cursor-grabbing active:scale-[0.98]"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold text-mute/60">{jobCode(job)}</span>
        <GripVertical size={13} className="text-mute/40" />
      </div>
      <div className="mt-1 flex items-center gap-2">
        <WoodBadge species={job.species} />
        <h3 className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{job.title || "Untitled job"}</h3>
      </div>
      <p className="mt-0.5 truncate text-[11px] font-medium text-mute">{job.client || "No client"}</p>
      <div className="mt-3">
        <Bar pct={stageProgress(job.stage)} />
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-mute/50">{job.type}</span>
        <Countdown days={daysUntil(job.due)} />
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

  if (jobs.length === 0) {
    return (
      <div className="p-4 lg:px-6">
        <Empty icon={Hammer} title="No commissions yet" hint="Log a build and it moves through the shop from deposit to delivery here." action="Log new commission" onAction={onNewJob} />
      </div>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto p-4 lg:px-6 scrollbar-hide">
      {STAGES.map((s) => {
        const col = jobs
          .filter((j) => (STAGE_KEYS.includes(j.stage) ? j.stage : "deposit") === s.key)
          .sort((a, b) => (daysUntil(a.due) ?? 999) - (daysUntil(b.due) ?? 999));
        return (
          <section
            key={s.key}
            onDragOver={(e) => { e.preventDefault(); setOver(s.key); }}
            onDrop={() => drop(s.key)}
            className={`flex w-[290px] shrink-0 flex-col rounded-2xl border transition-colors ${
              over === s.key ? "bg-signal/5 border-signal" : "bg-raise/30 border-edge"
            }`}
          >
            <header className="flex items-center justify-between border-b border-edge px-4 py-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-mute">{s.label}</span>
              <span className="font-mono text-[10px] font-black bg-paper border border-edge px-1.5 py-0.5 rounded-md text-ink shadow-sm">{col.length}</span>
            </header>
            <div className="flex min-h-[160px] flex-col gap-3 p-3">
              {col.length === 0 ? (
                <div className="flex-1 flex items-center justify-center border-2 border-dashed border-edge/50 rounded-xl m-1">
                  <p className="px-2 py-6 text-center text-[11px] font-bold uppercase tracking-tighter text-mute/30">Empty Column</p>
                </div>
              ) : (
                col.map((j) => <PipelineCard key={j.id} job={j} onOpen={onOpen} onDragStart={onDragStart} />)
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
