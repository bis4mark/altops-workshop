export default function MeasureResult({ m, onUseDims, onLightbox }) {
  return (
    <div className="mb-2.5 rounded-[10px] card p-3">
      <div className="flex gap-3">
        <button
          onClick={() => onLightbox(m.image)}
          aria-label="View measurement photo"
          className="h-[84px] w-[84px] shrink-0 cursor-pointer rounded-lg p-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1"
        >
          <img src={m.image} alt="Measurement reference photo" className="h-full w-full object-cover" />
        </button>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink">
              {m.result.total_boards} board(s) · {m.result.confidence} confidence
              {m.result.estimated_error_cm ? ` · est. accuracy ±${m.result.estimated_error_cm} cm` : ""}
              {m.result.reference_detected === false ? " · reference unclear" : ""}
            </span>
            <span className="text-[11px] text-mute">{m.date}</span>
          </div>
          {(m.result.items || []).map((it, i) => (
            <div key={i} className="mt-1.5 text-[13px]">
              <div className="font-semibold text-ink">
                {it.label}{" "}
                <span className="font-mono text-mute">
                  {it.length_cm}×{it.width_cm}{it.thickness_cm ? `×${it.thickness_cm}` : ""} cm
                </span>
              </div>
              {(it.material_guess || it.condition) && (
                <div className="text-[11px] text-mute">
                  {[it.material_guess, it.condition].filter(Boolean).join(" · ")}
                </div>
              )}
              <button onClick={() => onUseDims(it)} className="mt-1 text-[11px] font-bold text-signal">
                Use as job dimensions →
              </button>
            </div>
          ))}
          {m.result.recommended_product && (
            <div className="mt-1 text-[11px] text-signal">Best for: {m.result.recommended_product}</div>
          )}
        </div>
      </div>
    </div>
  );
}
