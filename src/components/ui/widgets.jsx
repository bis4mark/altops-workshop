/* Small shared pieces — stat tile, progress bar, severity pill,
   deadline chip, empty state, skeleton. */

export function Stat({ label, value, hint, icon: Icon, tone = "text-ink" }) {
  return (
    <div className="bg-panel border border-edge rounded-2xl p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="text-[10px] font-medium uppercase tracking-widest text-mute">{label}</span>
        {Icon && <Icon size={15} className="text-mute" />}
      </div>
      <div className={`mt-2 font-mono text-[28px] font-bold leading-none tabular-nums ${tone}`}>
        {value}
      </div>
      {hint && <div className="mt-1.5 text-xs text-mute font-medium">{hint}</div>}
    </div>
  );
}

export function Bar({ pct, tone = "bg-signal" }) {
  const v = Math.max(0, Math.min(100, pct));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-raise">
      <div
        className={`h-full rounded-full ${tone} transition-[width] duration-500`}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

const PILL_TONE = {
  neutral: "bg-raise text-mute border border-edge",
  amber: "bg-signal/15 text-signal border border-signal/20",
  ok: "bg-clear/15 text-clear border border-clear/20",
  warn: "bg-signal/15 text-signal border border-signal/20",
  alert: "bg-alert/15 text-alert border border-alert/20",
};
export function Pill({ tone = "neutral", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${PILL_TONE[tone]}`}
    >
      {children}
    </span>
  );
}

export function Countdown({ days }) {
  if (days === null || days === undefined) {
    return <span className="font-mono text-[11px] text-mute">no date</span>;
  }
  const tone = days < 0 ? "alert" : days <= 3 ? "warn" : "neutral";
  const text =
    days < 0 ? `${Math.abs(days)}d over` : days === 0 ? "due today" : `${days}d left`;
  return <Pill tone={tone}>{text}</Pill>;
}

export function Empty({ icon: Icon, title, hint, action, onAction }) {
  return (
    <div className="bg-panel border border-dashed border-edge rounded-2xl flex flex-col items-center gap-2 px-6 py-12 text-center">
      {Icon && <Icon size={26} className="text-mute" />}
      <div className="font-bold text-ink">{title}</div>
      {hint && <div className="max-w-[40ch] text-sm text-mute font-medium">{hint}</div>}
      {action && (
        <button onClick={onAction} className="bg-signal text-paper px-4 py-2 rounded-lg text-sm font-semibold hover:brightness-110 active:scale-[0.97] transition-all mt-2">
          {action}
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className = "h-4 w-full" }) {
  return <div className={`skeleton rounded ${className}`} />;
}

export function Spinner({ className = "h-3.5 w-3.5" }) {
  return (
    <span
      className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
    />
  );
}
