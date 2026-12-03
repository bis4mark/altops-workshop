const REF_COLOR = "#b45309";
const BOARD_COLOR = "#1d4ed8";

function points(quad, color, prefix, dot, stroke, font) {
  return quad.map(([x, y], i) => (
    <g key={`${prefix}-${i}`}>
      <circle cx={x} cy={y} r={dot} fill={color} stroke="#fff" strokeWidth={stroke / 2} />
      <text
        x={x + dot * 1.6} y={y - dot * 1.2}
        fontSize={font} fontWeight={700} fill="#fff"
        stroke={color} strokeWidth={font / 6} paintOrder="stroke"
      >
        {i + 1}
      </text>
    </g>
  ));
}

function outline(quad, color, key, stroke) {
  if (quad.length < 2) return null;
  const complete = quad.length === 4;
  return (
    <polygon key={key}
      points={quad.map((p) => p.join(",")).join(" ")}
      fill={color} fillOpacity={complete ? 0.12 : 0}
      stroke={color} strokeWidth={stroke}
      strokeDasharray={complete ? undefined : `${stroke * 3} ${stroke * 2}`}
    />
  );
}

export default function PickerCanvas({ image, natural, setNatural, pick, onAddPoint, stroke, dot, font }) {
  const { ref: refQuad, boards, pending } = pick;
  return (
    <div className="relative overflow-hidden rounded-lg bg-black">
      <img
        src={image}
        alt="Photo for corner measurement"
        className="block w-full select-none"
        onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
      />
      {natural && (
        <svg
          role="img"
          aria-label="Tap to place corner points on the photo"
          viewBox={`0 0 ${natural.w} ${natural.h}`}
          className="absolute inset-0 h-full w-full cursor-crosshair"
          onClick={onAddPoint}
          tabIndex={0}
        >
          {outline(refQuad, REF_COLOR, "ref", stroke)}
          {points(refQuad, REF_COLOR, "ref", dot, stroke, font)}
          {boards.map((quad, i) => (
            <g key={`b-${i}`}>
              {outline(quad, BOARD_COLOR, `bo-${i}`, stroke)}
              {points(quad, BOARD_COLOR, `bp-${i}`, dot, stroke, font)}
            </g>
          ))}
          {outline(pending, BOARD_COLOR, "pending", stroke)}
          {points(pending, BOARD_COLOR, "pend", dot, stroke, font)}
        </svg>
      )}
    </div>
  );
}
