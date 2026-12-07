import { DEPTH, project } from "@/lib/tetris/iso";
import { SHAPES } from "@/lib/tetris/shapes";

/**
 * Atlas-style line-art cover: the course's subject drawn as a white isometric
 * outline, built from the same object outlines as the footer builder.
 */
const SUBJECT: Record<string, string> = {
  FDM: "3D printer",
  Design: "Gear",
  Resin: "Helmet",
  Metal: "Propeller",
  Software: "Robot arm",
  Finishing: "Wrench",
};

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

const f = (n: number) => n.toFixed(2);

export function CourseCover({
  slug,
  topic = "",
  index,
  className = "",
}: {
  slug: string;
  topic?: string;
  /** Figure number shown in the corner caption. */
  index?: number;
  className?: string;
}) {
  const shape = SHAPES.find((s) => s.name === SUBJECT[topic]) ?? SHAPES[hash(slug) % SHAPES.length];
  const pt = (x: number, y: number, z: number) => project(x, y, z, 1).map(f).join(" ");

  // Bounds of the isometric view, padded, for the view box.
  const corners = [0, shape.width].flatMap((x) => [0, shape.height].flatMap((y) => [0, DEPTH].map((z) => project(x, y, z, 1))));
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const padX = (maxX - minX) * 0.55;
  const padY = (maxY - minY) * 0.3;
  const box = `${f(minX - padX)} ${f(minY - padY)} ${f(maxX - minX + padX * 2)} ${f(maxY - minY + padY * 2)}`;

  const front = shape.contours
    .map((c) => {
      let d = "";
      for (let i = 0; i < c.length; i += 2) d += `${i ? "L" : "M"}${pt(c[i], c[i + 1], DEPTH)}`;
      return d + "Z";
    })
    .join("");
  let rear = "";
  shape.contours.forEach((c, ci) => {
    const n = c.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (shape.back[ci][i] === "1" && shape.back[ci][j] === "1")
        rear += `M${pt(c[i * 2], c[i * 2 + 1], 0)}L${pt(c[j * 2], c[j * 2 + 1], 0)}`;
    }
  });
  for (const [x, y, a, b] of shape.connectors) rear += `M${pt(x, y, a)}L${pt(x, y, b)}`;

  return (
    <div className={`grid-lines grid-tight relative overflow-hidden bg-panel ${className}`}>
      <svg viewBox={box} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d={rear} fill="none" stroke="var(--muted)" strokeWidth="0.08" strokeLinejoin="round" />
        <path d={front} fill="none" stroke="var(--paper)" strokeWidth="0.12" strokeLinejoin="round" />
      </svg>
      <p className="label absolute bottom-3 left-3 !text-[10px]">
        {index !== undefined && `Fig. ${String(index + 1).padStart(2, "0")} — `}
        {shape.name}
      </p>
    </div>
  );
}
