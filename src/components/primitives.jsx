/** Shared form control class — defined in index.css. */
export const inputCls = "w-full rounded-lg border border-edge bg-paper px-3 py-2 text-sm focus-visible:border-signal focus-visible:ring-1 focus-visible:ring-signal focus-visible:outline-none transition-all placeholder:text-mute";

export function Field({ label, children, full }) {
  return (
    <label className={`flex flex-col gap-1.5 ${full ? "col-span-full" : ""}`}>
      <span className="text-[10px] font-medium uppercase tracking-widest text-mute">{label}</span>
      {children}
    </label>
  );
}
