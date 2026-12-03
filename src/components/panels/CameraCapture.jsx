export default function CameraCapture({ videoRef, canvasRef, onCapture, onCancel }) {
  return (
    <div className="relative mb-3 overflow-hidden rounded-[10px] bg-black">
      <video ref={videoRef} autoPlay playsInline muted className="block max-h-[60vh] w-full object-cover" />
      <div className="pointer-events-none absolute inset-[10%] rounded-lg border-2 border-dashed border-signal/60" />
      <canvas ref={canvasRef} className="hidden" />
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-3.5">
        <button onClick={onCancel} className="rounded-md bg-white/15 px-3.5 py-2 text-white">
          Cancel
        </button>
        <button
          onClick={onCapture}
          aria-label="Take photo"
          className="h-[62px] w-[62px] rounded-full border-4 border-white bg-amber"
        />
        <span className="w-[60px]" />
      </div>
    </div>
  );
}
