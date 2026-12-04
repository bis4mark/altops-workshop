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
        <div className="relative group shrink-0">
          <button
            onClick={onAction}
            title={`${action} (Ctrl+N)`}
            className="flex items-center gap-1.5 rounded-lg bg-signal px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 focus-visible:ring-offset-2"
          >
            <Plus size={15} />
            {action}
          </button>
          <div className="pointer-events-none absolute right-0 top-full mt-1.5 hidden group-hover:flex items-center gap-1.5 whitespace-nowrap rounded-md border border-edge bg-shell px-2 py-1 shadow-sm z-10">
            <span className="text-[11px] text-mute">New commission</span>
            <kbd className="rounded bg-raise px-1 py-0.5 font-mono text-[10px] text-mute border border-edge">Ctrl+N</kbd>
          </div>
        </div>
      )}
    </div>
  );
}
