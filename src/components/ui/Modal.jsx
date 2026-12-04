import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

/** Centered modal — max 640px per the design rules.
 *  Pass `icon` and `iconTone` to show a danger/warning icon block above the title.
 *  iconTone: "alert" (red) | "warn" (amber) | "info" (teal)
 */
export default function Modal({ open, title, onClose, children, footer, icon: Icon, iconTone = "alert" }) {
  const reduce = useReducedMotion();
  const panelRef = useRef(null);
  const titleId = "modal-title";

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // Move focus into the panel when it opens
    const frame = requestAnimationFrame(() => panelRef.current?.focus());
    return () => { window.removeEventListener("keydown", onKey); cancelAnimationFrame(frame); };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.16 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <div className="absolute inset-0 bg-ink/40" />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="card relative flex max-h-[85vh] w-full max-w-[560px] flex-col outline-none"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {Icon && (
              <div className={`flex justify-center pt-6 pb-2`}>
                <div className={`flex h-14 w-14 items-center justify-center rounded-full ${
                  iconTone === "alert" ? "bg-alert/10 text-alert" :
                  iconTone === "warn"  ? "bg-signal/10 text-signal" :
                                        "bg-clear/10 text-clear"
                }`}>
                  <Icon size={28} strokeWidth={1.75} />
                </div>
              </div>
            )}
            <header className={`flex items-center justify-between border-b border-edge px-5 ${Icon ? "pb-3.5 pt-2" : "py-3.5"}`}>
              <h2 id={titleId} className="font-semibold text-ink">{title}</h2>
              <button onClick={onClose} aria-label="Close modal" className="btn !px-2">
                <X size={15} />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-auto px-5 py-4">{children}</div>
            {footer && (
              <footer className="flex items-center justify-end gap-2 border-t border-edge px-5 py-3">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
