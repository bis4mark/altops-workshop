import { useMemo, useState } from "react";
import { AlertTriangle, ChevronRight, Database, RotateCcw } from "lucide-react";
import Modal from "./ui/Modal";
import { Field, inputCls } from "./primitives";

const missing = (val) => !val || !String(val).trim();

function useStorageUsage() {
  return useMemo(() => {
    try {
      let bytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        bytes += (k.length + (localStorage.getItem(k) || "").length) * 2; // UTF-16
      }
      return bytes;
    } catch {
      return 0;
    }
  }, []);
}

const exportCsv = (jobs) => {
  const header = ["Code", "Title", "Client", "Species", "Type", "Stage", "Price", "Paid", "Due", "Created"];
  const rows = jobs.map((j) => {
    const paid = (+j.deposit || 0) + (j.payments || []).reduce((s, p) => s + (+p.amount || 0), 0);
    return [
      `ALT-${j.id.slice(-4).toUpperCase()}`,
      j.title || "",
      j.client || "",
      j.species || "",
      j.type || "",
      j.stage || "",
      (+j.price || 0).toFixed(2),
      paid.toFixed(2),
      j.due || "",
      j.createdAt ? new Date(j.createdAt).toISOString().slice(0, 10) : "",
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
  });
  const csv = [header.join(","), ...rows].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `altops-jobs-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};

export default function Settings({ open, settings, onSave, onClose, onClearAll, onBackup, onRestore, jobs }) {
  const [draft, setDraft] = useState(settings);
  const storageBytes = useStorageUsage();
  const [more, setMore] = useState(false);
  const [note, setNote] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const up = (key, value) => setDraft((s) => ({ ...s, [key]: value }));

  const invalid = missing(draft.business);

  const save = () => {
    if (invalid) return;
    onSave(draft);
    onClose();
  };

  const backup = () => {
    const count = onBackup();
    setNote(`Saved a backup of ${count} records.`);
  };

  const restore = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setPendingFile(file);
  };

  const confirmRestore = async () => {
    try {
      const count = await onRestore(pendingFile);
      setNote(`Restored ${count} records. Reloading…`);
    } catch (err) {
      setNote(err.message
        ? `${err.message} — make sure you are using a backup JSON file downloaded from this app.`
        : "That file could not be restored. Download a fresh backup from this app and try again.");
    } finally {
      setPendingFile(null);
    }
  };

  return (
    <>
    <Modal
      open={open && !confirmClear && !pendingFile}
      title="Business settings"
      onClose={onClose}
      footer={
        <>
          <button
            onClick={() => setConfirmClear(true)}
            className="mr-auto text-[13px] text-alert hover:underline"
          >
            Clear all jobs
          </button>
          <button onClick={onClose} className="btn">
            Cancel
          </button>
          <button onClick={save} disabled={invalid} className="btn btn-amber">
            Save
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Field label="Business name *">
          <input
            className={`${inputCls} ${invalid ? "border-alert focus:border-alert" : ""}`}
            value={draft.business}
            onChange={(e) => up("business", e.target.value)}
          />
          {invalid && <p className="text-xs text-alert">Business name is required.</p>}
        </Field>
        <Field label="Shop floor capacity (concurrent builds)">
          <input
            type="number"
            min="1"
            className={inputCls}
            value={draft.capacity}
            onChange={(e) => up("capacity", Math.max(1, parseInt(e.target.value, 10) || 1))}
          />
        </Field>

        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore((v) => !v)}
          className="inline-flex items-center gap-1 self-start text-[13px] font-semibold text-signal"
        >
          <ChevronRight size={14} className={`transition-transform ${more ? "rotate-90" : ""}`} />
          {more ? "Fewer options" : "More options"}
        </button>

        {more && (
          <div className="flex flex-col gap-3">
            <Field label="Tagline">
              <input className={inputCls} value={draft.tagline} onChange={(e) => up("tagline", e.target.value)} />
            </Field>
            <Field label="Location">
              <input className={inputCls} value={draft.location} onChange={(e) => up("location", e.target.value)} />
            </Field>
            <Field label="Phone">
              <input className={inputCls} value={draft.phone} onChange={(e) => up("phone", e.target.value)} />
            </Field>
          </div>
        )}

        <div className="mt-1 border-t border-edge pt-3">
          <div className="mb-3 flex items-center gap-2">
            <Database size={12} className="text-mute" />
            <span className="label">Storage</span>
          </div>
          {(() => {
            const LIMIT = 5 * 1024 * 1024; // 5 MB typical localStorage quota
            const pct = Math.min(100, (storageBytes / LIMIT) * 100);
            const kb = (storageBytes / 1024).toFixed(1);
            const warn = pct > 80;
            return (
              <div className="mb-3">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-mute">{kb} KB used</span>
                  <span className={warn ? "font-semibold text-alert" : "text-mute"}>
                    {pct.toFixed(1)}% of ~5 MB
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-raise">
                  <div
                    className={`h-full rounded-full transition-all ${warn ? "bg-alert" : "bg-clear"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {warn && (
                  <p className="mt-1.5 text-xs text-alert">
                    Storage is almost full. Download a backup, then clear old jobs to free space.
                  </p>
                )}
              </div>
            );
          })()}
          <span className="label">Backup</span>
          <p className="mt-1 text-xs text-mute">
            Jobs, stock and timecards live only in this browser. Keep a file you can restore on another machine.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" onClick={backup} className="btn">
              Download backup
            </button>
            <label className="btn cursor-pointer">
              Restore from file
              <input type="file" accept="application/json,.json" className="hidden" onChange={restore} />
            </label>
            {jobs && jobs.length > 0 && (
              <button type="button" onClick={() => exportCsv(jobs)} className="btn" title="Export job list as CSV — open in Excel or share">
                Export jobs CSV
              </button>
            )}
          </div>
          {note && <p className="mt-1.5 text-xs text-mute">{note}</p>}
        </div>
      </div>
    </Modal>

    <Modal
      open={confirmClear}
      title="Delete all jobs?"
      icon={AlertTriangle}
      iconTone="alert"
      onClose={() => setConfirmClear(false)}
      footer={
        <>
          <button onClick={() => setConfirmClear(false)} className="btn">Keep them</button>
          <button onClick={() => { setConfirmClear(false); onClearAll(); }} className="btn btn-amber">Yes, delete all</button>
        </>
      }
    >
      <p className="text-sm text-mute">Every job, measurement, photo and estimate will be permanently removed. This cannot be undone — download a backup first if you need a record.</p>
    </Modal>

    <Modal
      open={!!pendingFile}
      title="Restore from backup?"
      icon={RotateCcw}
      iconTone="warn"
      onClose={() => setPendingFile(null)}
      footer={
        <>
          <button onClick={() => setPendingFile(null)} className="btn">Cancel</button>
          <button onClick={confirmRestore} className="btn btn-amber">Yes, restore</button>
        </>
      }
    >
      <p className="text-sm text-mute">This replaces every job, stock item and timecard in this browser with the contents of <span className="font-semibold text-ink">{pendingFile?.name}</span>. Your current data will be overwritten.</p>
    </Modal>
    </>
  );
}
