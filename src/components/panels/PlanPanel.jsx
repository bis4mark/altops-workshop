import { useState } from "react";
import { Plus, X } from "lucide-react";
import { buildPlan, DEFAULT_SHEET, packMaterial, SHEET_SIZES } from "../../lib/plan";
import { Field, inputCls } from "../primitives";
import CutPlanResult from "./CutPlanResult";

const BLANK_PART = { name: "", L: "", Wd: "", qty: "1", mat: "MDF" };

export default function PlanPanel({ j, patch, setTab }) {
  const saved = j.plan;
  const [t, setT] = useState(saved ? saved.t : 18);
  const [addingPart, setAddingPart] = useState(false);
  const [newPart, setNewPart] = useState(BLANK_PART);
  const [shelves, setShelves] = useState(saved ? saved.shelves : 1);
  const [doors, setDoors] = useState(saved ? saved.doors : 2);
  const [sheetKey, setSheetKey] = useState(
    saved && saved.sheet ? SHEET_SIZES.find((s) => s.w === saved.sheet.w && s.h === saved.sheet.h)?.key || DEFAULT_SHEET.key : DEFAULT_SHEET.key
  );
  const [kerf, setKerf] = useState(saved && saved.kerf != null ? saved.kerf : 3);
  const [grain, setGrain] = useState(saved ? saved.grain !== false : true);
  const plan = saved;
  const missing = !j.W || !j.H;

  const generate = () => {
    const sheet = SHEET_SIZES.find((s) => s.key === sheetKey) || DEFAULT_SHEET;
    const p = buildPlan(j, +t, +shelves, +doors, { sheet, kerf: +kerf || 0, grain });
    if (p) patch({ plan: p });
  };

  return (
    <div>
      {missing && (
        <div className="mb-3 rounded-lg bg-alert/10 p-3 text-[13px] text-alert">
          Set Width and Height on the Details tab first.
        </div>
      )}

      <div className="no-print">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Board thickness (mm)">
            <input type="number" className={inputCls} value={t} onChange={(e) => setT(e.target.value)} />
          </Field>
          <Field label="Shelves">
            <input type="number" className={inputCls} value={shelves} onChange={(e) => setShelves(e.target.value)} />
          </Field>
          <Field label="Doors">
            <input type="number" className={inputCls} value={doors} onChange={(e) => setDoors(e.target.value)} />
          </Field>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Sheet size">
            <select className={inputCls} value={sheetKey} onChange={(e) => setSheetKey(e.target.value)}>
              {SHEET_SIZES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Saw kerf (mm)" title="Material lost to the saw blade per cut — typically 3 mm for a circular saw">
            <input type="number" min="0" className={inputCls} value={kerf} onChange={(e) => setKerf(e.target.value)} title="Material lost to the saw blade per cut — typically 3 mm for a circular saw" />
          </Field>
        </div>

        <label className="mt-3 flex items-center gap-2 text-[13px] text-ink" title="Prevents rotating panels 90° — keeps wood grain running vertically on doors and side panels">
          <input type="checkbox" checked={grain} onChange={(e) => setGrain(e.target.checked)} />
          Keep grain direction (never turn doors or side panels)
        </label>

        <button
          onClick={generate}
          disabled={missing}
          className="btn btn-amber mt-3 disabled:opacity-50"
        >
          Generate cut plan
        </button>
      </div>

      {plan && (
        <>
          <CutPlanResult plan={plan} j={j} />
          <div className="no-print mt-3 border-t border-edge pt-3">
            {!addingPart ? (
              <button
                onClick={() => setAddingPart(true)}
                className="flex items-center gap-1.5 text-[13px] font-semibold text-signal"
              >
                <Plus size={13} /> Add custom part
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const p = {
                    name: newPart.name || "Custom",
                    L: +newPart.L || 0,
                    Wd: +newPart.Wd || 0,
                    qty: Math.max(1, +newPart.qty || 1),
                    mat: newPart.mat || "MDF",
                    grain: false,
                    custom: true,
                  };
                  const nextParts = [...plan.parts, p];
                  // Re-pack all materials so sheet counts reflect the new part
                  const groups = {};
                  for (const part of nextParts) {
                    (groups[part.mat] ||= []);
                    for (let i = 0; i < part.qty; i++) {
                      groups[part.mat].push({ L: part.L, Wd: part.Wd, name: part.name, grain: part.grain || null });
                    }
                  }
                  const nextBoards = Object.entries(groups).map(([mat, pieces]) => {
                    const packed = packMaterial(pieces, { sheetW: plan.sheet?.w ?? 2440, sheetH: plan.sheet?.h ?? 1220, kerf: plan.kerf ?? 3, grain: plan.grain !== false });
                    return { mat, count: packed.count, ...packed };
                  });
                  patch({ plan: { ...plan, parts: nextParts, boards: nextBoards } });
                  setNewPart(BLANK_PART);
                  setAddingPart(false);
                }}
                className="flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-ink">Custom part</span>
                  <button type="button" onClick={() => setAddingPart(false)} aria-label="Cancel" className="text-mute hover:text-ink"><X size={14} /></button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Field label="Name">
                    <input className={inputCls} value={newPart.name} onChange={(e) => setNewPart((p) => ({ ...p, name: e.target.value }))} placeholder="Shelf" />
                  </Field>
                  <Field label="Length (mm)">
                    <input type="number" className={inputCls} value={newPart.L} onChange={(e) => setNewPart((p) => ({ ...p, L: e.target.value }))} />
                  </Field>
                  <Field label="Width (mm)">
                    <input type="number" className={inputCls} value={newPart.Wd} onChange={(e) => setNewPart((p) => ({ ...p, Wd: e.target.value }))} />
                  </Field>
                  <Field label="Qty">
                    <input type="number" min="1" className={inputCls} value={newPart.qty} onChange={(e) => setNewPart((p) => ({ ...p, qty: e.target.value }))} />
                  </Field>
                </div>
                <Field label="Material">
                  <input className={inputCls} value={newPart.mat} onChange={(e) => setNewPart((p) => ({ ...p, mat: e.target.value }))} placeholder="MDF, Plywood…" />
                </Field>
                <button type="submit" className="btn btn-amber self-start">Add to cut list</button>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );
}
