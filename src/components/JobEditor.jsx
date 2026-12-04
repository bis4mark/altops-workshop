import { useEffect, useRef, useState } from "react";
import DetailsPanel from "./panels/DetailsPanel";
import MeasurePanel from "./panels/MeasurePanel";
import EstimatePanel from "./panels/EstimatePanel";
import PlanPanel from "./panels/PlanPanel";
import PreviewPanel from "./panels/PreviewPanel";
import DrawingsPanel from "./panels/DrawingsPanel";
import PhotosPanel from "./panels/PhotosPanel";
import Modal from "./ui/Modal";
import { Spinner } from "./ui/widgets";
import { Copy, Trash2 } from "lucide-react";

const TABS = [
  ["details", "Details"],
  ["notes", "Notes"],
  ["measure", "Measure"],
  ["estimate", "Estimate"],
  ["plan", "Plan"],
  ["preview", "3D Preview"],
  ["drawings", "Drawings"],
  ["photos", "Photos"],
];

const isDone = (key, job) => {
  if (key === "notes") return !!(job.notes || "").trim();
  if (key === "measure") return (job.measurements || []).length > 0;
  if (key === "estimate") return !!job.estimate;
  if (key === "plan") return !!job.plan;
  if (key === "drawings") return !!job.plan;
  return false;
};

export default function JobEditor({ job, settings, onSave, onPatch, onCancel, onDelete, onDuplicate, onComplete, setLightbox }) {
  const [j, setJ] = useState(job);
  const [tab, setTab] = useState("details");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [patchedAt, setPatchedAt] = useState(null);
  const patchTimerRef = useRef(null);

  useEffect(() => {
    if (!patchedAt) return;
    clearTimeout(patchTimerRef.current);
    patchTimerRef.current = setTimeout(() => setPatchedAt(null), 2000);
    return () => clearTimeout(patchTimerRef.current);
  }, [patchedAt]);

  const up = (key, value) => setJ((x) => ({ ...x, [key]: value }));
  const patch = (partial) => {
    const next = { ...j, ...partial };
    setJ(next);
    onPatch(next);
    setPatchedAt(Date.now());
  };

  const invalid = !j.title?.trim() || !j.W || !j.H;
  const save = async () => {
    setSaving(true);
    await onSave(j);
  };

  return (
    <div className="flex h-full flex-col">
      <div role="tablist" className="no-print -mx-5 flex overflow-x-auto border-b border-edge px-5">
        {TABS.map(([key, label]) => {
          const done = isDone(key, j) && tab !== key;
          const active = tab === key;
          return (
            <button
              key={key}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`relative shrink-0 pb-3 pr-5 pt-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1 ${
                active ? "text-signal" : "text-mute hover:text-ink"
              }`}
            >
              {done && !active ? <span className="mr-1 text-clear">✓</span> : null}
              {label}
              {active && (
                <span className="absolute bottom-0 left-0 right-5 h-0.5 rounded-t-full bg-signal" />
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-auto py-4">
        {tab === "details" && <DetailsPanel j={j} up={up} />}
        {tab === "notes" && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-mute">Workshop notes visible only inside this job — grain details, special instructions, client requests.</p>
            <textarea
              aria-label="Workshop notes"
              className="min-h-[220px] w-full rounded-lg border border-edge bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-mute focus-visible:border-signal focus-visible:outline-none resize-y"
              value={j.notes || ""}
              onChange={(e) => up("notes", e.target.value)}
              placeholder="e.g. Client wants grain running horizontally on doors. Use Sapele from the back rack — already planed."
            />
          </div>
        )}
        {tab === "measure" && (
          <MeasurePanel
            j={j}
            patch={patch}
            setLightbox={setLightbox}
            onUseDims={(m) => {
              patch({
                W: String(Math.round(m.length_cm * 10)),
                H: String(Math.round(m.width_cm * 10)),
              });
              setTab("details");
            }}
          />
        )}
        {tab === "estimate" && <EstimatePanel j={j} patch={patch} settings={settings} />}
        {tab === "plan" && <PlanPanel j={j} patch={patch} setTab={setTab} />}
        {tab === "preview" && <PreviewPanel j={j} patch={patch} />}
        {tab === "drawings" && <DrawingsPanel j={j} patch={patch} />}
        {tab === "photos" && <PhotosPanel j={j} setJ={setJ} setLightbox={setLightbox} />}
      </div>

      <Modal
        open={confirmDelete}
        title="Delete this job?"
        icon={Trash2}
        iconTone="alert"
        onClose={() => setConfirmDelete(false)}
        footer={
          <>
            <button onClick={() => setConfirmDelete(false)} className="btn">Keep it</button>
            <button onClick={() => { setConfirmDelete(false); onDelete(j.id); }} className="btn btn-amber">Yes, delete job</button>
          </>
        }
      >
        <p className="text-sm text-mute">This removes <span className="font-semibold text-ink">{j.title || "this job"}</span> and all its measurements, photos, and estimates permanently. You cannot undo this.</p>
      </Modal>

      <div className="no-print flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-edge pt-3">
        <div className="flex items-center gap-2">
          <button onClick={() => setConfirmDelete(true)} className="text-sm font-medium text-alert hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-alert/60 rounded">
            Delete job
          </button>
          {onDuplicate && (
            <button
              onClick={() => onDuplicate(j)}
              title="Duplicate this job — opens a copy ready to edit"
              className="flex items-center gap-1.5 text-sm font-medium text-mute hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal/60 rounded"
            >
              <Copy size={13} /> Duplicate
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {patchedAt && (
            <span className="text-xs text-clear font-medium">Autosaved ✓</span>
          )}
          {onComplete && j.stage !== "delivery" && (
            <button
              onClick={() => onComplete(j)}
              title="Mark fully paid, move to Delivery, and close"
              className="flex items-center gap-1.5 rounded-lg border border-clear px-3 py-1.5 text-xs font-semibold text-clear hover:bg-clear/10 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clear/60"
            >
              Complete &amp; close
            </button>
          )}
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-semibold text-mute hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50 focus-visible:ring-offset-1">
            Cancel
          </button>
          <button
            onClick={save}
            disabled={invalid || saving}
            title={invalid ? "Add a job title, width and height before saving" : undefined}
            className="flex items-center gap-2 bg-signal text-paper px-4 py-2 rounded-lg text-sm font-semibold hover:brightness-110 active:scale-[0.97] transition-all disabled:opacity-50"
          >
            {saving ? <><Spinner /> Saving</> : "Done"}
          </button>
        </div>
      </div>
    </div>
  );
}
