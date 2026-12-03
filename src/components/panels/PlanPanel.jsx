import { useState } from "react";
import { buildPlan, DEFAULT_SHEET, SHEET_SIZES } from "../../lib/plan";
import { Field, inputCls } from "../primitives";
import CutPlanResult from "./CutPlanResult";

export default function PlanPanel({ j, patch, setTab }) {
  const saved = j.plan;
  const [t, setT] = useState(saved ? saved.t : 18);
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
          className="mt-3 rounded-lg bg-ink px-4 py-2.5 font-semibold text-canvas transition-[filter,transform] hover:brightness-110 active:scale-[0.97] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1"
        >
          Generate cut plan
        </button>
      </div>

      {plan && <CutPlanResult plan={plan} j={j} />}
    </div>
  );
}
