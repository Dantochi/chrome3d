/**
 * Atlas-style white line art for the four process steps, drawn in isometric
 * projection: a part as a wireframe, exploded into slices, printed under a
 * nozzle, then finished as one smooth body.
 */
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const S = 34; // scene unit in px

function iso(x: number, y: number, z: number): [number, number] {
  return [200 + (x - y) * COS * S, 215 + (x + y) * SIN * S - z * S];
}
const pts = (p: [number, number, number][]) =>
  p
    .map(([x, y, z]) =>
      iso(x, y, z)
        .map((n) => n.toFixed(1))
        .join(","),
    )
    .join(" ");

/** A box with its three visible faces outlined (hidden edges left out). */
function Box({
  x = 0,
  y = 0,
  z,
  w,
  d,
  h,
  dash = false,
}: {
  x?: number;
  y?: number;
  z: number;
  w: number;
  d: number;
  h: number;
  dash?: boolean;
}) {
  const t = z + h;
  const props = {
    fill: "var(--ink)",
    stroke: "currentColor",
    strokeWidth: 1,
    strokeDasharray: dash ? "3 4" : undefined,
  };
  return (
    <g>
      <polygon
        {...props}
        points={pts([
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y + d, t],
          [x, y + d, t],
        ])}
      />
      <polygon
        {...props}
        points={pts([
          [x + w, y, z],
          [x + w, y + d, z],
          [x + w, y + d, t],
          [x + w, y, t],
        ])}
      />
      <polygon
        {...props}
        points={pts([
          [x, y, t],
          [x + w, y, t],
          [x + w, y + d, t],
          [x, y + d, t],
        ])}
      />
    </g>
  );
}

function Dimension({ from, to, text }: { from: [number, number, number]; to: [number, number, number]; text: string }) {
  const [a, b] = [iso(...from), iso(...to)];
  return (
    <g className="text-muted" stroke="currentColor" strokeWidth="0.75">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <text
        x={(a[0] + b[0]) / 2 + 8}
        y={(a[1] + b[1]) / 2 + 14}
        fill="currentColor"
        stroke="none"
        fontSize="10"
        fontFamily="var(--font-geist-mono)"
      >
        {text}
      </text>
    </g>
  );
}

const SLICES = 6;

export function ProcessArt({ step }: { step: number }) {
  const W = 4;
  const D = 3;
  const H = 3;
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full text-paper" aria-hidden>
      {step === 0 && (
        <g>
          <Box z={0} w={W} d={D} h={H} dash />
          <Dimension from={[0, D + 0.8, 0]} to={[W, D + 0.8, 0]} text="80.0" />
          <Dimension from={[W + 0.8, 0, 0]} to={[W + 0.8, D, 0]} text="60.0" />
          <Dimension from={[W + 0.6, -0.6, 0]} to={[W + 0.6, -0.6, H]} text="60.0" />
        </g>
      )}
      {step === 1 &&
        Array.from({ length: SLICES }, (_, i) => (
          <Box key={i} z={i * (H / SLICES) * 1.9 - 1.6} w={W} d={D} h={H / SLICES} />
        ))}
      {step === 2 && (
        <g>
          {Array.from({ length: 4 }, (_, i) => (
            <Box key={i} z={i * (H / SLICES)} w={W} d={D} h={H / SLICES} />
          ))}
          <Box x={W * 0.5} y={D * 0.4} z={H * 0.67 + 1.4} w={0.5} d={0.5} h={1.6} />
          <polygon
            fill="var(--signal)"
            points={pts([
              [W * 0.5 + 0.25, D * 0.4 + 0.25, H * 0.67 + 0.05],
              [W * 0.5, D * 0.4, H * 0.67 + 1.4],
              [W * 0.5 + 0.5, D * 0.4 + 0.5, H * 0.67 + 1.4],
            ])}
          />
        </g>
      )}
      {step === 3 && (
        <g>
          <Box z={0} w={W} d={D} h={H} />
          {[0.25, 0.5, 0.75].map((k) => (
            <polyline
              key={k}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="0.75"
              points={pts([
                [W * k, 0, H],
                [W * k, D, H],
                [W * k, D, 0],
              ])}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
