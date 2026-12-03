export default function PreviewControls({ hardwareStyle, setHardwareStyle, assembly, setAssembly }) {
  return (
    <div className="mb-2.5 flex flex-wrap items-center gap-3">
      <div className="flex gap-1.5">
        {[["bar", "Bar handle"], ["knob", "Round knob"]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setHardwareStyle(key)}
            className={`rounded-md px-3 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1 ${
              hardwareStyle === key ? "bg-ink text-white" : "text-ink hover:bg-raise"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <label
        className="flex min-w-[220px] flex-1 items-center gap-2 text-[13px] text-mute"
        title="Slide left to separate all parts — useful for checking the cut list. Slide right to see the finished cabinet."
      >
        <span className="shrink-0">
          {assembly === 0 ? "Exploded" : assembly === 100 ? "Assembled" : `${assembly}%`}
        </span>
        <input
          type="range" min="0" max="100" value={assembly}
          aria-label="Assembly view — 0% exploded, 100% assembled"
          onChange={(e) => setAssembly(+e.target.value)}
          className="w-full"
        />
      </label>
    </div>
  );
}
