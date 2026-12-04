import { useRef, useState } from "react";
import { Download } from "lucide-react";
import { fileToThumb } from "../../lib/image";

const downloadAllPhotos = (photos, jobTitle) => {
  const slug = (jobTitle || "job").replace(/[^a-z0-9]/gi, "-").toLowerCase();
  photos.forEach((dataUrl, i) => {
    const ext = dataUrl.startsWith("data:image/png") ? "png" : "jpg";
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${slug}-photo-${i + 1}.${ext}`;
    a.click();
  });
};

export default function PhotosPanel({ j, setJ, setLightbox }) {
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const photos = j.photos || [];

  const add = async (files) => {
    setBusy(true);
    const next = [...photos];
    for (const file of Array.from(files).slice(0, 8 - next.length)) {
      try {
        next.push(await fileToThumb(file, 1000, 0.72));
      } catch {
        /* skip an unreadable file */
      }
    }
    setJ((x) => ({ ...x, photos: next }));
    setBusy(false);
  };

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[13px] font-bold">Photos ({photos.length}/8)</span>
        <div className="flex items-center gap-2">
          {photos.length > 0 && (
            <button
              onClick={() => downloadAllPhotos(photos, j.title)}
              title="Download all photos"
              className="flex items-center gap-1 text-[13px] font-semibold text-mute hover:text-ink transition-colors"
            >
              <Download size={13} /> Download all
            </button>
          )}
          <button
            onClick={() => fileRef.current && fileRef.current.click()}
            disabled={busy || photos.length >= 8}
            className="text-[13px] font-semibold text-signal disabled:opacity-50"
          >
            {busy ? "Adding…" : "+ Add photos"}
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && add(e.target.files)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {photos.map((p, i) => (
          <div key={i} className="relative group/photo">
            <button
              onClick={() => setLightbox(p)}
              className={`block h-[90px] w-[90px] cursor-pointer rounded-lg border p-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1 ${i === 0 ? "border-signal" : "border-edge"}`}
              aria-label={`View photo ${i + 1}${i === 0 ? " (cover)" : ""}`}
            >
              <img
                src={p}
                alt={`Job photo ${i + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
            {i === 0 && (
              <span className="absolute bottom-0 left-0 right-0 bg-signal/80 py-0.5 text-center text-[9px] font-bold uppercase tracking-wider text-white">Cover</span>
            )}
            {i > 0 && (
              <button
                onClick={() => setJ((x) => {
                  const arr = [...x.photos];
                  const [moved] = arr.splice(i, 1);
                  arr.unshift(moved);
                  return { ...x, photos: arr };
                })}
                aria-label={`Set photo ${i + 1} as cover`}
                title="Set as cover photo"
                className="absolute bottom-0 left-0 right-0 hidden group-hover/photo:block bg-signal/80 py-0.5 text-center text-[9px] font-bold uppercase tracking-wider text-white"
              >
                Set cover
              </button>
            )}
            <button
              onClick={() => setJ((x) => ({ ...x, photos: x.photos.filter((_, k) => k !== i) }))}
              aria-label={`Remove photo ${i + 1}`}
              className="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-full bg-alert text-xs text-white"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 text-xs text-mute">
        Tip: tick “Show in portfolio” on the Details tab to feature this build publicly.
      </div>
    </div>
  );
}
