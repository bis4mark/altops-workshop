import { useRef, useState } from "react";
import { REF_OBJECTS } from "../../lib/constants";
import { canvasDown, fileToThumb } from "../../lib/image";
import { measurePhoto } from "../../lib/measure";
import { LOCAL_REFERENCES } from "../../lib/measureGeometry";
import { inputCls } from "../primitives";
import CameraCapture from "./CameraCapture";
import CornerPicker from "./CornerPicker";
import MeasureResult from "./MeasureResult";

const ALLOWED = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function MeasurePanel({ j, patch, setLightbox, onUseDims }) {
  const [ref, setRef] = useState(REF_OBJECTS[0]);
  const [customRef, setCustomRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [cam, setCam] = useState(false);
  const [pendingImg, setPendingImg] = useState(null);
  const [picking, setPicking] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  /* Only references with a known size in both directions can anchor a local
     measurement. A tape measure shows a scale but has no fixed extent. */
  const localRef = LOCAL_REFERENCES[ref] ? { ...LOCAL_REFERENCES[ref], label: ref } : null;

  const stopCam = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCam(false);
  };
  const startCam = async () => {
    setErr(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 } } });
      streamRef.current = stream;
      setCam(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 100);
    } catch {
      setErr("Camera blocked. Allow permission or upload a photo instead.");
    }
  };
  const capture = () => {
    const v = videoRef.current, c = canvasRef.current;
    if (!v || !c) return;
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    stopCam();
    setPendingImg(canvasDown(c, 1100, 0.8));
  };
  const save = (entry) => {
    patch({ measurements: [{ id: Date.now(), date: new Date().toLocaleDateString("en-GB"), ...entry }, ...(j.measurements || [])].slice(0, 6) });
    setPendingImg(null);
    setPicking(false);
  };
  const analyze = async (dataUrl) => {
    setBusy(true); setErr(null);
    const refText = ref === "Custom reference object" && customRef ? customRef : ref;
    try {
      const result = await measurePhoto(dataUrl, refText);
      save({ image: dataUrl, result, ref: refText });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const onUpload = async (file) => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      setErr(`Please upload a JPEG, PNG or WEBP photo. You selected "${file.type || "unknown format"}". If your photo is HEIC, take a screenshot of it first then upload that.`);
      return;
    }
    try { setPendingImg(await fileToThumb(file, 1100, 0.8)); }
    catch { setErr("Could not read that image. Please use a JPEG, PNG or WEBP photo."); }
  };

  return (
    <div>
      {picking && pendingImg ? (
        <CornerPicker image={pendingImg} reference={localRef}
          onDone={(result) => save({ image: pendingImg, result, ref })}
          onCancel={() => setPicking(false)} />
      ) : pendingImg ? (
        <div className="mb-3 rounded-[10px] card p-3">
          <img src={pendingImg} alt="" className="mb-2 max-h-[240px] w-full rounded-lg bg-black object-contain" />
          <div className="mb-2 text-xs text-mute">Pick how to read this photo. Tapping corners measures it here on the phone, for free; the AI estimate sends the photo off and can also guess material.</div>
          <div className="flex flex-wrap gap-2">
            {localRef && (
              <button onClick={() => setPicking(true)} className="flex-1 rounded-lg bg-ink p-2.5 text-sm font-semibold text-white transition-[filter,transform] hover:brightness-110 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1">
                Tap corners (free, offline)
              </button>
            )}
            <button onClick={() => analyze(pendingImg)} disabled={busy} className="flex-1 rounded-lg border border-signal p-2.5 text-sm font-semibold text-signal transition-colors hover:bg-signal/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1">
              Estimate with AI
            </button>
            <button onClick={() => setPendingImg(null)} className="rounded-lg px-3 py-2.5 text-sm text-mute hover:text-ink active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50 focus-visible:ring-offset-1">
              Cancel
            </button>
          </div>
          {!localRef && <div className="mt-2 text-[11px] text-mute">{ref} has no fixed size to measure against, so only the AI path can read this photo. Pick A4 paper, a brick, a card or a ruler to measure offline.</div>}
        </div>
      ) : cam ? (
        <CameraCapture videoRef={videoRef} canvasRef={canvasRef} onCapture={capture} onCancel={stopCam} />
      ) : (
        <>
          <div className="mb-3 rounded-[10px] card p-3.5">
            <div className="mb-2 text-xs text-mute">Place a reference object beside the wood, in the same plane, so the app can work out real size. A4, brick, card and ruler measure offline by tapping corners.</div>
            <div className="flex flex-wrap items-center gap-1.5">
              {REF_OBJECTS.map((r) => (
                <button key={r} onClick={() => setRef(r)} className={`rounded-lg border px-2.5 py-1.5 text-xs text-ink backdrop-blur transition-colors ${ref === r ? "border-signal bg-signal/15" : "border-edge bg-paper"}`}>{r}</button>
              ))}
            </div>
            {ref === "Custom reference object" && (
              <input aria-label="Custom reference object description" className={`${inputCls} mt-2`} value={customRef} onChange={(e) => setCustomRef(e.target.value)} placeholder="e.g. jerry can 40cm tall" />
            )}
          </div>
          <div className="mb-3 flex gap-2">
            <button onClick={startCam} disabled={busy} className="flex-1 rounded-lg bg-ink p-3 font-semibold text-white transition-[filter,transform] hover:brightness-110 active:scale-[0.97] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1">Open camera</button>
            <button onClick={() => fileRef.current && fileRef.current.click()} disabled={busy} className="flex-1 rounded-lg border border-signal p-3 font-semibold text-signal transition-colors active:scale-[0.97] hover:bg-signal/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-1">Upload photo (JPEG/PNG)</button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={(e) => onUpload(e.target.files && e.target.files[0])} />
          </div>
        </>
      )}

      {busy && <div className="p-4 text-center font-semibold text-amber">Analyzing dimensions…</div>}
      {err && <div className="mb-3 rounded-lg bg-alert/10 p-3 text-[13px] text-alert">{err}</div>}

      {(j.measurements || []).map((m) => (
        <MeasureResult key={m.id} m={m} onUseDims={onUseDims} onLightbox={setLightbox} />
      ))}
    </div>
  );
}
