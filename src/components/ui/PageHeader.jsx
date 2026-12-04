import { Plus } from "lucide-react";

export default function PageHeader({ eyebrow, title, action, onAction, children }) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 pb-5 pt-5 lg:px-6">
      <div>
        <p className="label text-signal">{eyebrow}</p>
        <h1 className="mt-0.5 text-3xl font-bold leading-tight text-ink">{title}</h1>
        {children && <div className="mt-1">{children}</div>}
      </div>
      {action && (
        <button
          onClick={onAction}
          className="shrink-0 flex items-center gap-1.5 rounded-lg bg-signal px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 focus-visible:ring-offset-2"
        >
          <Plus size={15} />
          {action}
        </button>
      )}
    </div>
  );
}
