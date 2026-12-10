export type Point = readonly [number, number];

export type OctilinearCorner = "sharp" | "round" | "chamfer";

export type OctilinearPathOptions = {
  /** One kind for every vertex, or a list mapped onto interior vertices (open) / all vertices (closed). */
  corner?: OctilinearCorner | readonly OctilinearCorner[];
  /** Fillet / chamfer size in viewBox units. Clamped to 40% of each adjacent segment. */
  radius?: number;
  closed?: boolean;
};

function resolveCorner(
  spec: OctilinearCorner | readonly OctilinearCorner[] | undefined,
  index: number
): OctilinearCorner {
  if (typeof spec === "string") return spec;
  if (Array.isArray(spec)) {
    return spec[index] ?? spec[spec.length - 1] ?? "sharp";
  }
  return "sharp";
}

function isAllSharp(spec: OctilinearCorner | readonly OctilinearCorner[] | undefined) {
  if (spec == null || spec === "sharp") return true;
  if (Array.isArray(spec)) return spec.every((item) => item === "sharp");
  return false;
}

const EPS = 0.001;

function fmt(n: number) {
  return Number(n.toFixed(2));
}

function fmtPt(p: Point) {
  return `${fmt(p[0])} ${fmt(p[1])}`;
}

function near(a: Point, b: Point) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]) < EPS;
}

function sub(a: Point, b: Point): Point {
  return [a[0] - b[0], a[1] - b[1]];
}

function add(a: Point, b: Point): Point {
  return [a[0] + b[0], a[1] + b[1]];
}

function scale(a: Point, s: number): Point {
  return [a[0] * s, a[1] * s];
}

function len(a: Point) {
  return Math.hypot(a[0], a[1]);
}

function unit(a: Point): Point {
  const l = len(a);
  if (l < EPS) return [0, 0];
  return [a[0] / l, a[1] / l];
}

function clampRadius(radius: number, inLen: number, outLen: number) {
  return Math.min(radius, inLen * 0.4, outLen * 0.4);
}

function isRightTurn(u: Point, v: Point) {
  return Math.abs(u[0] * v[0] + u[1] * v[1]) < 0.12;
}

type CornerGeom = {
  a: Point;
  b: Point;
  curr: Point;
  r: number;
  right: boolean;
};

function cornerGeom(
  prev: Point,
  curr: Point,
  next: Point,
  radius: number
): CornerGeom {
  const incoming = sub(curr, prev);
  const outgoing = sub(next, curr);
  const u = unit(incoming);
  const v = unit(outgoing);
  const r = clampRadius(radius, len(incoming), len(outgoing));
  return {
    a: sub(curr, scale(u, r)),
    b: add(curr, scale(v, r)),
    curr,
    r,
    right: isRightTurn(u, v),
  };
}

function fromAToB(geom: CornerGeom, corner: OctilinearCorner): string {
  if (geom.r < 0.5 || corner === "sharp") {
    return `L ${fmtPt(geom.curr)}`;
  }
  if (corner === "chamfer") {
    return geom.right
      ? `L ${fmtPt(geom.a)} L ${fmtPt(geom.b)}`
      : `L ${fmtPt(geom.curr)}`;
  }
  return `L ${fmtPt(geom.a)} Q ${fmtPt(geom.curr)} ${fmtPt(geom.b)}`;
}

function startClosed(geom: CornerGeom, corner: OctilinearCorner): string {
  if (geom.r < 0.5 || corner === "sharp") {
    return `M ${fmtPt(geom.curr)}`;
  }
  if (corner === "chamfer") {
    return geom.right
      ? `M ${fmtPt(geom.a)} L ${fmtPt(geom.b)}`
      : `M ${fmtPt(geom.curr)}`;
  }
  return `M ${fmtPt(geom.a)} Q ${fmtPt(geom.curr)} ${fmtPt(geom.b)}`;
}

/** Polyline of 0° / 45° / 90° segments. Round = geometric fillet, not stroke-linejoin. Chamfer stays octilinear only on 90° turns. */
export function octilinearPath(
  points: Point[],
  options: OctilinearPathOptions = {}
): string {
  const spec = options.corner;
  const radius = options.radius ?? 12;
  const closed = options.closed ?? false;
  if (points.length < 2) return "";

  let pts = points;
  if (closed && pts.length >= 3 && near(pts[0], pts[pts.length - 1])) {
    pts = pts.slice(0, -1);
  }
  const n = pts.length;
  if (n < 2) return "";

  if (isAllSharp(spec) || n === 2) {
    const body = `M ${fmtPt(pts[0])}${pts
      .slice(1)
      .map((p) => ` L ${fmtPt(p)}`)
      .join("")}`;
    return closed ? `${body} Z` : body;
  }

  if (!closed) {
    let d = `M ${fmtPt(pts[0])}`;
    for (let i = 1; i < n - 1; i += 1) {
      d += ` ${fromAToB(
        cornerGeom(pts[i - 1], pts[i], pts[i + 1], radius),
        resolveCorner(spec, i - 1)
      )}`;
    }
    d += ` L ${fmtPt(pts[n - 1])}`;
    return d;
  }

  const geoms = pts.map((_, i) =>
    cornerGeom(pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], radius)
  );
  let d = startClosed(geoms[0], resolveCorner(spec, 0));
  for (let i = 1; i < n; i += 1) {
    d += ` ${fromAToB(geoms[i], resolveCorner(spec, i))}`;
  }
  d += ` L ${fmtPt(geoms[0].a)}`;
  return d;
}
