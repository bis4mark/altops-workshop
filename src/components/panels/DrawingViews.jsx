const MARGIN = 110;
const DIM_FONT = 30;
const LABEL_FONT = 24;

export function Dim({ dim }) {
  return (
    <g stroke="#333" strokeWidth={3} fill="none">
      <line {...dim.line} />
      {dim.ticks.map((t, i) => <line key={i} {...t} />)}
      <text
        x={dim.textPos.x}
        y={dim.textPos.y}
        fontSize={DIM_FONT}
        fontWeight={600}
        fill="#222"
        stroke="none"
        textAnchor="middle"
        transform={dim.rotate ? `rotate(-90, ${dim.textPos.x}, ${dim.textPos.y})` : undefined}
      >
        {dim.text}
      </text>
    </g>
  );
}

export function OrthoView({ title, view }) {
  const { minX, minY, maxX, maxY } = view.bounds;
  const vb = `${minX - MARGIN} ${minY - MARGIN} ${maxX - minX + MARGIN * 2} ${maxY - minY + MARGIN * 2}`;
  const h = maxY;
  return (
    <div className="rounded-lg border border-edge bg-white p-2">
      <div className="mb-1 text-xs font-semibold text-mute">{title}</div>
      <svg viewBox={vb} className="h-auto w-full" preserveAspectRatio="xMidYMid meet">
        {view.rects.map((r) => (
          <g key={r.id}>
            <rect
              x={r.x} y={h - r.y - r.h} width={r.w} height={r.h}
              fill={r.material === "hardware" ? "#c9c9c9" : "#e9ddc8"}
              stroke={r.hidden ? "none" : r.material === "hardware" ? "#6b6b6b" : "#5a4a33"}
              strokeWidth={r.material === "hardware" ? 2 : 2.5}
            />
            {!r.hidden && r.w > 100 && r.h > 50 && (
              <text x={r.x + r.w / 2} y={h - r.y - r.h / 2} fontSize={LABEL_FONT} fontWeight={500}
                fill="#5a4a33" textAnchor="middle" dominantBaseline="middle">{r.label}</text>
            )}
          </g>
        ))}
        {view.rects.filter((r) => r.hidden).map((r) => (
          <rect key={`h-${r.id}`} x={r.x} y={h - r.y - r.h} width={r.w} height={r.h}
            fill="none" stroke="#8b857c" strokeWidth={2} strokeDasharray="9 7" />
        ))}
        <Dim dim={view.dimH} />
        <Dim dim={view.dimV} />
      </svg>
    </div>
  );
}

export function ExplodedView({ exploded }) {
  const { minX, minY, maxX, maxY } = exploded.bounds;
  const pad = 40;
  const vb = `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`;
  const shadeFill = { top: "#f0e4cf", left: "#cdb48c", right: "#b89b6e" };
  return (
    <div className="rounded-lg border border-edge bg-white p-2">
      <div className="mb-1 text-xs font-semibold text-mute">Exploded assembly</div>
      <svg viewBox={vb} width="100%" height="260" preserveAspectRatio="xMidYMid meet">
        {exploded.parts.map((part) => (
          <g key={part.id}>
            {part.faces.map((face, i) => (
              <polygon key={i}
                points={face.points.map(([x, y]) => `${x},${y}`).join(" ")}
                fill={shadeFill[face.shade]} stroke="#5a4a33" strokeWidth={1}
              />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
