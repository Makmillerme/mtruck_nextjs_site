/**
 * /contact atmosphere — signal arcs, biased lower-left
 * (lighting + arcs mirrored vs previous lower-right).
 */

export type ContactArc = {
  id: string;
  cx: number;
  cy: number;
  r: number;
  start: number;
  end: number;
  opacity: number;
};

export type ContactMark = { x: number; y: number; size?: number; opacity?: number };

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function polar(cx: number, cy: number, r: number, a: number): [number, number] {
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

export function contactArcPath(
  cx: number,
  cy: number,
  r: number,
  start: number,
  end: number
): string {
  const [x1, y1] = polar(cx, cy, r, start);
  const [x2, y2] = polar(cx, cy, r, end);
  const sweep = end - start;
  const large = Math.abs(sweep) > Math.PI ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweepFlag} ${x2} ${y2}`;
}

export function contactAtmosphere(
  width: number,
  height: number
): { arcs: ContactArc[]; marks: ContactMark[] } {
  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  const wide = w >= 720;
  const base = Math.min(w, h);

  // Lower-left anchor — mirrored from previous lower-right.
  const cx = wide ? w * 0.12 : w * 0.08;
  const cy = wide ? h * 0.72 : h * 0.78;

  const radii = wide
    ? [0.22, 0.36, 0.52, 0.72, 0.94].map((f) => clamp(base * f, 64, 520))
    : [0.28, 0.48, 0.72].map((f) => clamp(base * f, 56, 280));

  // Open toward content (right / up-right).
  const start = Math.PI * 0.82;
  const end = Math.PI * 1.92;

  const arcs: ContactArc[] = radii.map((r, i) => ({
    id: `arc-${i}`,
    cx,
    cy,
    r,
    start,
    end,
    opacity: clamp(0.2 - i * 0.028, 0.08, 0.2),
  }));

  const marks: ContactMark[] = [];
  if (wide) {
    const mid = radii[2] ?? radii[0];
    const tip = polar(cx, cy, mid, start + (end - start) * 0.35);
    const tip2 = polar(cx, cy, radii[1] ?? mid, start + (end - start) * 0.7);
    marks.push(
      { x: tip[0], y: tip[1], size: 4, opacity: 0.34 },
      { x: tip2[0], y: tip2[1], size: 3, opacity: 0.28 },
      { x: cx + mid * 0.15, y: cy - mid * 0.55, size: 3, opacity: 0.22 }
    );
  } else {
    const mid = radii[1] ?? radii[0];
    const tip = polar(cx, cy, mid, start + (end - start) * 0.45);
    marks.push({ x: tip[0], y: tip[1], size: 3.5, opacity: 0.3 });
  }

  return { arcs, marks };
}
