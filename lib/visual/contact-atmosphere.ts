import type { OctilinearPathOptions, Point } from "@/lib/visual/octilinear-path";

export type AtmosphereStroke = {
  id: string;
  points: Point[];
  opacity: number;
} & OctilinearPathOptions;

export type AtmosphereMark = { x: number; y: number; size?: number };

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/** Yard plan for /contact: скоби + driveway + chamfered pad. Coordinates in CSS px. */
export function contactAtmosphere(
  width: number,
  height: number
): { strokes: AtmosphereStroke[]; marks: AtmosphereMark[] } {
  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  const inset = w < 480 ? 28 : 48;
  const arm = clamp(Math.min(w, h) * 0.15, 72, 148);
  const step = clamp(Math.min(w, h) * 0.07, 48, 88);
  const radius = clamp(step * 0.45, 16, 32);
  const tick = clamp(step * 0.4, 20, 32);
  const L = inset;
  const T = inset;
  const R = w - inset;
  const B = h - inset;
  const wide = w >= 720;

  const strokes: AtmosphereStroke[] = [
    {
      id: "tl",
      points: [
        [L, T + arm],
        [L, T],
        [L + arm, T],
      ],
      opacity: 0.38,
    },
    {
      id: "tr",
      points: [
        [R - arm, T],
        [R, T],
        [R, T + arm],
      ],
      corner: "chamfer",
      radius,
      opacity: 0.38,
    },
    {
      id: "bl",
      points: [
        [L, B - arm],
        [L, B],
        [L + arm, B],
      ],
      corner: "chamfer",
      radius,
      opacity: 0.38,
    },
    {
      id: "br",
      points: [
        [R - arm, B],
        [R, B],
        [R, B - arm],
      ],
      opacity: 0.38,
    },
  ];

  const marks: AtmosphereMark[] = [];
  const railX = L + clamp(w * 0.05, 40, 72);
  const topY = T + 28;

  if (wide) {
    const lotL = Math.max(railX + step * 2 + 96, w * 0.5);
    const lotT = T + 28;
    const lotR = R - 8;
    const lotB = clamp(h * 0.4, lotT + step + 72, h * 0.48);
    const midY = clamp(h * 0.4, topY + step + 48, lotB);
    const runY = midY + step;
    const enterX = lotL;
    const enterY = lotT;

    strokes.push({
      id: "drive",
      points: [
        [railX, topY],
        [railX, midY],
        [railX + step, runY],
        [enterX - step, runY],
        [enterX, midY],
        [enterX, lotT + step],
        [enterX + step, enterY],
      ],
      corner: "chamfer",
      radius,
      opacity: 0.5,
    });

    strokes.push({
      id: "lot",
      points: [
        [lotL, lotT],
        [lotR - step, lotT],
        [lotR, lotT + step],
        [lotR, lotB],
        [lotL, lotB],
      ],
      corner: "chamfer",
      radius,
      closed: true,
      opacity: 0.28,
    });

    if (lotR - lotL > 220) {
      strokes.push({
        id: "bay",
        points: [
          [lotL + 48, lotB - 40],
          [lotL + 48, lotT + 64],
          [lotR - 48, lotT + 64],
        ],
        corner: "chamfer",
        radius: 16,
        opacity: 0.22,
      });
    }

    const span = midY - topY;
    for (const t of [0.28, 0.5, 0.72]) {
      const y = topY + span * t;
      strokes.push({
        id: `tick-${t}`,
        points: [
          [railX, y],
          [railX + tick, y + tick],
        ],
        opacity: 0.3,
      });
    }

    marks.push(
      { x: railX, y: topY, size: 5 },
      { x: enterX + step, y: enterY, size: 5 },
      { x: lotR, y: lotB, size: 4 }
    );
  } else {
    const midY = h * 0.46;
    const runY = Math.min(midY + step, B - 96);

    strokes.push({
      id: "drive",
      points: [
        [railX, topY],
        [railX, midY],
        [railX + step, runY],
        [Math.min(R - arm, railX + step + w * 0.55), runY],
      ],
      corner: "chamfer",
      radius,
      opacity: 0.5,
    });

    const span = midY - topY;
    for (const t of [0.34, 0.66]) {
      const y = topY + span * t;
      strokes.push({
        id: `tick-${t}`,
        points: [
          [railX, y],
          [railX + tick, y + tick],
        ],
        opacity: 0.3,
      });
    }

    marks.push(
      { x: railX, y: topY, size: 5 },
      {
        x: Math.min(R - arm, railX + step + w * 0.55),
        y: runY,
        size: 4,
      }
    );
  }

  return { strokes, marks };
}
