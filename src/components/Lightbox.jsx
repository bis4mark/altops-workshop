export default function Lightbox({ src, alt, onClose }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      tabIndex={0}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-5 outline-none"
    >
      <img src={src} alt={alt || "Job photo"} className="max-h-full max-w-full rounded-md" />
    </div>
  );
}
