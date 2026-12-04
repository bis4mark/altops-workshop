/** Bottom-centre toast stack. Auto-dismisses after `ttl` ms; an entry with
 *  `action` stays a beat longer so there's time to actually click Undo. */
export default function ToastHost({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="pointer-events-auto flex items-center gap-3 rounded-lg bg-shell px-4 py-2.5
                     text-[13px] text-white shadow-lg"
        >
          <span>{t.message}</span>
          {t.action && (
            <button
              onClick={() => { t.action.onClick(); onDismiss(t.id); }}
              className="font-semibold text-signal hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
            >
              {t.action.label}
            </button>
          )}
          <button
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="ml-auto text-white/50 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50 rounded"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
