import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

/** Right-side drawer — the job editor lives in here. Max 620px. */
export default function Drawer({ open, code, title, subtitle, onClose, children, footer }) {
  const reduce = useReducedMotion();
  const panelRef = useRef(null);
  const titleId = "drawer-title";

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const frame = requestAnimationFrame(() => panelRef.current?.focus());
    return () => { window.removeEventListener("keydown", onKey); cancelAnimationFrame(frame); };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="drawer"
          className="fixed inset-0 z-50 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
        >
          <div className="absolute inset-0 bg-ink/30" onMouseDown={onClose} />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative flex h-full w-full max-w-[620px] flex-col border-l border-edge bg-paper outline-none"
            initial={{ x: reduce ? 0 : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: reduce ? 0 : "100%" }}
            transition={{ duration: reduce ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="flex shrink-0 items-start justify-between border-b border-edge px-5 py-4">
              <div>
                {code && <p className="font-mono text-xs font-semibold text-signal">{code}</p>}
                <h2 id={titleId} className={`font-semibold text-ink ${code ? "mt-0.5 text-xl" : "text-lg"}`}>{title}</h2>
                {subtitle && <p className="mt-0.5 text-xs text-mute">{subtitle}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="btn !px-2">
                <X size={15} />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-auto px-5 py-5">{children}</div>
            {footer && (
              <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-edge px-5 py-3">
                {footer}
              </footer>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
