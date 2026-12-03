import { Pill } from "./ui/widgets";

const stockTone = (qty, reorder) =>
  qty <= reorder ? "alert" : qty <= reorder * 1.35 ? "warn" : "ok";
const stockText = (qty, reorder) =>
  qty <= reorder ? "Low stock" : qty <= reorder * 1.35 ? "Order soon" : "In stock";

export default function ConsumableCard({ c, onRemove, onSetQty }) {
  const tone = stockTone(c.qty, c.reorder);
  return (
    <div className={`card p-3 border-l-2 ${tone === "alert" ? "border-l-alert" : tone === "warn" ? "border-l-signal" : "border-l-transparent"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-medium text-ink">{c.name}</div>
        <button
          onClick={() => onRemove(c)}
          aria-label={`Remove ${c.name}`}
          className="shrink-0 rounded px-1 text-xs text-mute transition-colors hover:bg-alert/10 hover:text-alert"
        >
          ✕
        </button>
      </div>
      <div className="mt-2 flex items-end gap-1">
        <input
          type="number"
          value={c.qty}
          aria-label={`Quantity of ${c.name}`}
          onChange={(e) => onSetQty(c, +e.target.value)}
          className="w-16 rounded border border-edge bg-paper px-1.5 py-0.5 font-mono text-lg font-bold focus-visible:border-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
        />
        <span className="mb-0.5 text-xs text-mute">{c.unit}</span>
      </div>
      <div className="mt-2"><Pill tone={tone}>{stockText(c.qty, c.reorder)}</Pill></div>
    </div>
  );
}
