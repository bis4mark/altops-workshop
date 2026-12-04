import SheetMap from "../ui/SheetMap";

const ith = "border border-edge-2 px-2.5 py-2 text-center text-xs";
const itd = "border-b border-edge px-2.5 py-1.5 text-center text-xs";
const pct = (v) => `${Math.round((v || 0) * 100)}%`;

export default function CutPlanResult({ plan, j }) {
  const totalSheets = plan.boards.reduce((s, b) => s + b.count, 0);
  return (
    <div className="mt-3.5">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {plan.boards.map((b) => (
            <div key={b.mat} className="rounded-[10px] border border-amber/50 bg-amber/10 px-3.5 py-2.5 backdrop-blur-md">
              <div className="text-xl font-extrabold text-amber">{b.count}</div>
              <div className="text-xs text-mute">
                {b.mat} sheet{b.count !== 1 ? "s" : ""}
                {b.yield != null ? ` · ${pct(b.yield)} used` : ""}
              </div>
            </div>
          ))}
        </div>
        <div className="text-right text-xs text-mute">
          <div className="font-mono text-lg font-bold text-ink">{totalSheets}</div>
          sheets total
        </div>
      </div>

      <table className="w-full border-collapse text-[13px]" aria-label="Cut list parts">
        <thead>
          <tr className="bg-ink/10 text-ink">
            <th className={ith}>Part</th>
            <th className={ith}>Size (mm)</th>
            <th className={ith}>Qty</th>
            <th className={ith}>Material</th>
          </tr>
        </thead>
        <tbody className="font-mono">
          {plan.parts.map((p, i) => (
            <tr key={i}>
              <td className={`${itd} text-left`}>{p.name}{p.grain && <span className="ml-1 text-[10px] text-mute">grain</span>}</td>
              <td className={itd}>{p.L} × {p.Wd}</td>
              <td className={itd}>{p.qty}</td>
              <td className={itd}>{p.mat}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {plan.boards.some((b) => b.sheets) && (
        <div className="mt-4 flex flex-col gap-4">
          {plan.boards.filter((b) => b.sheets).map((b) => (
            <section key={b.mat}>
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="text-sm font-semibold text-ink">{b.mat}</h3>
                <span className="font-mono text-[11px] text-mute">
                  {b.count} × {plan.sheet ? `${plan.sheet.w}×${plan.sheet.h}` : "sheet"} · {pct(b.yield)} used
                </span>
              </div>
              {b.sheets.some((s) => s.overflow) && (
                <p className="mb-2 rounded bg-alert/10 p-2 text-xs text-alert">
                  A piece is larger than the sheet. Choose a bigger sheet size or split the panel.
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {b.sheets.map((s) => (
                  <SheetMap key={s.index} sheet={s} mat={b.mat}
                    width={plan.sheet ? plan.sheet.w : 2440} height={plan.sheet ? plan.sheet.h : 1220}
                    cabinetW={j.W ? Math.round(j.W / 10) : null} cabinetD={j.D ? Math.round(j.D / 10) : null}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="no-print mt-3">
        <button onClick={() => window.print()} className="btn btn-amber">Print cut plan</button>
      </div>
    </div>
  );
}
