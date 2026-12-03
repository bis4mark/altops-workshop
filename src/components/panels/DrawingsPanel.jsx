import { useMemo } from "react";
import { buildGeometry3D } from "../../lib/geometry3d";
import { buildTechnicalDrawing } from "../../lib/technicalDrawing";
import { OrthoView, ExplodedView } from "./DrawingViews";

export default function DrawingsPanel({ j }) {
  const dwg = useMemo(() => {
    if (!j.plan || !j.W || !j.H) return null;
    const geometry = buildGeometry3D(j, j.plan, "bar");
    return buildTechnicalDrawing(j, j.plan, geometry);
  }, [j.plan, j.W, j.H, j.D, j.type, j.species]);

  if (!dwg) {
    return (
      <div className="rounded-lg bg-alert/10 p-3 text-[13px] text-alert">
        Generate a cut plan on the Plan tab first.
      </div>
    );
  }

  return (
    <div className="drawing-sheet">
      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
        <OrthoView title="Front elevation" view={dwg.front} />
        <OrthoView title="Side elevation" view={dwg.side} />
        <OrthoView title="Plan (top)" view={dwg.top} />
        <ExplodedView exploded={dwg.exploded} />
      </div>
      <p className="mt-2 text-[11px] text-mute">
        Solid edges are visible from that direction; dashed edges are hidden behind a nearer panel.
        All three views are orthographic, so parallel edges stay parallel.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg border border-edge p-3 text-[13px] sm:grid-cols-4">
        <div><span className="text-mute">Job</span><div className="font-semibold">{j.title || "Untitled"}</div></div>
        <div><span className="text-mute">Type / species</span><div className="font-semibold">{j.type} · {j.species}</div></div>
        <div><span className="text-mute">Overall (mm)</span><div className="font-semibold">{j.W} × {j.D || "-"} × {j.H}</div></div>
        <div><span className="text-mute">Date</span><div className="font-semibold">{new Date().toLocaleDateString()}</div></div>
      </div>
      <div className="no-print mt-3">
        <button onClick={() => window.print()} className="btn btn-amber">Print drawings</button>
      </div>
    </div>
  );
}
