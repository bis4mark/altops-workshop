import { useMemo, useRef } from "react";
import PageEnter, { PageItem } from "./ui/PageEnter";
import PageHeader from "./ui/PageHeader";
import { FileImage, FolderOpen, ImagePlus, Ruler, ScrollText } from "lucide-react";
import { Empty } from "./ui/widgets";
import WoodBadge from "./ui/WoodBadge";
import { buildPlan } from "../lib/plan";
import { fileToThumb } from "../lib/image";
import { download, jobCode, money } from "../lib/format";

function cutListText(job, plan) {
  const rows = plan.parts.map(
    (p) => `  ${String(p.qty).padStart(2)} ×  ${String(p.L).padStart(5)} × ${String(p.Wd).padStart(4)} mm   ${p.name} (${p.mat})`,
  );
  const size = plan.sheet ? `${plan.sheet.w}×${plan.sheet.h}` : "2440×1220";
  const boards = plan.boards.map(
    (b) => `  ${b.count} × ${b.mat} sheet (${size})${b.yield != null ? ` — ${Math.round(b.yield * 100)}% used` : ""}`,
  );
  return [
    `ALTOPS FURNITURE ENTERPRISE — CUT LIST`,
    `${jobCode(job)}  ${job.title || "Untitled"}`,
    `Client: ${job.client || "—"}   Species: ${job.species}   Price: ${money(job.price)}`,
    `Board thickness ${plan.t}mm · ${plan.shelves} shelves · ${plan.doors} doors`,
    ``,
    `SHEET GOODS`,
    ...boards,
    ``,
    `PANELS`,
    ...rows,
    ``,
    `Generated ${new Date().toLocaleString("en-GB")}`,
  ].join("\n");
}

function LockerCard({ j, onOpen, onAddPhoto }) {
  const fileRef = useRef({});

  const plan = useMemo(
    () => j.plan || buildPlan(j, 18, 1, 2),
    [j.plan, j.W, j.H, j.D, j.parts, j.species]
  );

  const photos = j.photos || [];
  const sheets = plan ? plan.boards.reduce((s, b) => s + b.count, 0) : null;

  const pick = async (file) => {
    if (!file) return;
    try {
      onAddPhoto(j.id, await fileToThumb(file, 1200, 0.72));
    } catch { /* skip unreadable */ }
  };

  return (
    <article key={j.id} className="group card overflow-hidden">
      <div className="aspect-video overflow-hidden bg-raise">
        {photos[0] ? (
          <img src={photos[0]} alt={`${j.title || "Job"} reference photo`} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 text-mute/50">
            <FileImage size={22} />
            <span className="text-[10px] font-mono uppercase tracking-widest">No photo yet</span>
          </div>
        )}
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2">
          <WoodBadge species={j.species} />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{j.title || "Untitled"}</span>
          <span className="font-mono text-[11px] text-mute">{jobCode(j)}</span>
        </div>
        <div className="mt-2 flex items-center gap-3 text-xs text-mute">
          <span className="inline-flex items-center gap-1"><FileImage size={12} /> {photos.length}</span>
          {sheets !== null && (
            <span className="inline-flex items-center gap-1"><Ruler size={12} /> {sheets} sheets · {plan.parts.length} parts</span>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button onClick={() => onOpen(j)} className="btn !py-1 !text-xs">Open folder</button>
          <button
            onClick={() => plan && download(`cutlist-${jobCode(j).slice(1)}.txt`, cutListText(j, plan))}
            disabled={!plan}
            className="btn !py-1 !text-xs"
          >
            <ScrollText size={13} /> Cut list
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn !py-1 !text-xs"
          >
            <ImagePlus size={13} /> Reference
          </button>
          <input
            ref={(el) => (fileRef.current = el)}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pick(e.target.files && e.target.files[0])}
          />
        </div>
      </div>
    </article>
  );
}

export default function Locker({ jobs, onOpen, onNewJob, onAddPhoto }) {

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col">
        <PageHeader eyebrow="DRAWINGS, JIGS & TEMPLATES" title="Workshop Locker" />
        <div className="p-4 lg:px-6">
          <Empty icon={FolderOpen} title="Keep workshop files close" hint="Drawings, jigs, templates and grain-match photos all live here — one folder per commission." action="Add workshop file" onAction={onNewJob} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader eyebrow="DRAWINGS, JIGS & TEMPLATES" title="Workshop Locker" />
      <PageEnter className="grid grid-cols-1 gap-3 px-4 pb-6 sm:grid-cols-2 lg:grid-cols-3 lg:px-6">
      {jobs.map((j) => (
        <PageItem key={j.id}>
          <LockerCard j={j} onOpen={onOpen} onAddPhoto={onAddPhoto} />
        </PageItem>
      ))}
      </PageEnter>
    </div>
  );
}
