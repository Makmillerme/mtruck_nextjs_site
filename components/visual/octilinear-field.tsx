import {
  octilinearPath,
  type OctilinearPathOptions,
  type Point,
} from "@/lib/visual/octilinear-path";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function hairlinePath(points: Point[], options: OctilinearPathOptions = {}) {
  return octilinearPath(points, options);
}

export function Hairline({
  d,
  opacity = 0.45,
  cap = "square",
}: {
  d: string;
  opacity?: number;
  cap?: "square" | "round" | "butt";
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap={cap}
      strokeLinejoin="miter"
      vectorEffect="non-scaling-stroke"
      opacity={opacity}
    />
  );
}

export function HairMark({
  x,
  y,
  size = 5,
  opacity = 0.55,
}: {
  x: number;
  y: number;
  size?: number;
  opacity?: number;
}) {
  const h = size / 2;
  return (
    <rect
      x={x - h}
      y={y - h}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      vectorEffect="non-scaling-stroke"
      opacity={opacity}
    />
  );
}

export function LineBoard({
  tone = "navy",
  viewBox = "0 0 720 400",
  lines,
  children,
  className,
}: {
  tone?: "navy" | "paper";
  viewBox?: string;
  lines: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const navy = tone === "navy";
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-sm border",
        navy
          ? "border-white/10 bg-[#061020] text-white"
          : "border-border bg-card text-foreground",
        className
      )}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 size-full"
        fill="none"
        aria-hidden
      >
        {lines}
      </svg>
      {children ? (
        <div className="relative z-10 h-full min-h-0">{children}</div>
      ) : null}
    </div>
  );
}
