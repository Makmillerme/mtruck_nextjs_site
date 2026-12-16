import type { OctilinearPathOptions, Point } from "@/lib/visual/octilinear-path";

type AtmosphereStroke = {
  id: string;
  points: Point[];
  opacity: number;
} & OctilinearPathOptions;

type AtmosphereMark = { x: number; y: number; size?: number };

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/** Blueprint plate for /services #about. Not the /contact yard. CSS-px, 0/45/90. */
export function aboutAtmosphere(
  width: number,
  height: number
): { strokes: AtmosphereStroke[]; marks: AtmosphereMark[] } {
  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  const inset = w < 480 ? 24 : 44;
  const step = clamp(Math.min(w, h) * 0.075, 36, 72);
  const T = inset;
  const R = w - inset;
  const wide = w >= 720;

  const strokes: AtmosphereStroke[] = [];
  const marks: AtmosphereMark[] = [];

  if (wide) {
    const hatchX = w * 0.58;
    const hatchY = T + 12;
    const run = clamp(Math.min(R - hatchX, h * 0.38), 96, 240);
    for (let i = 0; i < 6; i += 1) {
      const o = i * (step * 0.48);
      const a: Point = [hatchX + o, hatchY];
      const b: Point = [hatchX + o + run, hatchY + run];
      if (a[0] > R - 12) break;
      strokes.push({
        id: `hatch-${i}`,
        points: [
          a,
          [Math.min(b[0], R), Math.min(b[1], h * 0.48)],
        ],
        opacity: 0.14,
      });
    }

  } else {
    const run = clamp(w * 0.42, 80, 160);
    strokes.push({
      id: "hatch-m",
      points: [
        [w * 0.42, T + 16],
        [w * 0.42 + run, T + 16 + run],
      ],
      opacity: 0.16,
    });
  }

  return { strokes, marks };
}
