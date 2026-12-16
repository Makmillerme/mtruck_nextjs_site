"use client";

import { Hairline, hairlinePath } from "@/components/visual/octilinear-field";
import { cn } from "@/lib/utils";
import type { OctilinearCorner, Point } from "@/lib/visual/octilinear-path";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

function useBoxSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      setBox({ w: rect.width, h: rect.height });
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, box };
}

const CORNER_BOX = 56;

export type LineCornerDir = "tl" | "tr" | "bl" | "br";

const CORNER_POINTS: Record<LineCornerDir, Point[]> = {
  tl: [
    [0, CORNER_BOX],
    [0, 0],
    [CORNER_BOX, 0],
  ],
  tr: [
    [0, 0],
    [CORNER_BOX, 0],
    [CORNER_BOX, CORNER_BOX],
  ],
  bl: [
    [0, 0],
    [0, CORNER_BOX],
    [CORNER_BOX, CORNER_BOX],
  ],
  br: [
    [0, CORNER_BOX],
    [CORNER_BOX, CORNER_BOX],
    [CORNER_BOX, 0],
  ],
};

/** Diagonal pair from the Скоби kit: chamfer TR+BL, sharp TL+BR. */
const FRAME_CORNER: Record<LineCornerDir, OctilinearCorner> = {
  tl: "sharp",
  tr: "chamfer",
  bl: "chamfer",
  br: "sharp",
};

export function LineSurface({
  tone = "paper",
  className,
  children,
}: {
  tone?: "navy" | "paper";
  className?: string;
  children: ReactNode;
}) {
  const navy = tone === "navy";
  return (
    <div
      className={cn(
        "rounded-sm border",
        navy
          ? "border-white/10 bg-[#061020] text-white"
          : "border-border bg-card text-foreground",
        className
      )}
    >
      {children}
    </div>
  );
}

export function LineCorner({
  dir,
  corner,
  radius = 12,
  className,
}: {
  dir: LineCornerDir;
  corner?: OctilinearCorner;
  radius?: number;
  className?: string;
}) {
  const kind = corner ?? FRAME_CORNER[dir];
  return (
    <svg
      viewBox={`0 0 ${CORNER_BOX} ${CORNER_BOX}`}
      className={cn(
        "block size-8 shrink-0 overflow-visible sm:size-14",
        className
      )}
      fill="none"
      aria-hidden
    >
      <Hairline
        d={hairlinePath(CORNER_POINTS[dir], { corner: kind, radius })}
        cap={kind === "round" ? "round" : "square"}
        opacity={0.5}
      />
    </svg>
  );
}

function LineRun({
  axis,
  align,
}: {
  axis: "x" | "y";
  align: "start" | "end";
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none bg-current opacity-50",
        axis === "x" ? "h-px w-full" : "h-full w-px",
        axis === "x" && (align === "start" ? "self-start" : "self-end"),
        axis === "y" && (align === "start" ? "justify-self-start" : "justify-self-end")
      )}
    />
  );
}

const FRAME_GRID =
  "grid grid-cols-[2rem_minmax(0,1fr)_2rem] grid-rows-[2rem_minmax(0,1fr)_2rem] sm:grid-cols-[3.5rem_minmax(0,1fr)_3.5rem] sm:grid-rows-[3.5rem_minmax(0,1fr)_3.5rem]";

/** Corners occupy their own tracks — content never sits on a stroke. */
export type LineFrameCorners = "pair" | "sharp" | "chamfer";

function frameCorner(
  dir: LineCornerDir,
  corners: LineFrameCorners
): OctilinearCorner {
  if (corners === "pair") return FRAME_CORNER[dir];
  return corners;
}

const FRAME_GRID_FROM_MD =
  "grid grid-cols-[0_minmax(0,1fr)_0] grid-rows-[0_minmax(0,1fr)_0] md:grid-cols-[3.5rem_minmax(0,1fr)_3.5rem] md:grid-rows-[3.5rem_minmax(0,1fr)_3.5rem]";

export function LineFrame({
  children,
  connect = false,
  inset = "room",
  corners = "pair",
  /** always = all breakpoints; md = no corner SVGs/gutters below md (phone). */
  showFrom = "always",
  className,
}: {
  children: ReactNode;
  /** Full contour (connectors between corners). Off = скоби only. */
  connect?: boolean;
  /** room = padded text; flush = media sits in the content track (still off the stroke). */
  inset?: "room" | "flush";
  /** pair = Скоби diagonal; sharp/chamfer = all four match (mirror). */
  corners?: LineFrameCorners;
  showFrom?: "always" | "md";
  className?: string;
}) {
  const fromMd = showFrom === "md";
  // Keep corners in the 3×3 grid (never `hidden`/`display:none`) — removing
  // them shifts children into the zero-width tracks and blows mobile overflow.
  const cornerMute = fromMd
    ? "pointer-events-none opacity-0 md:opacity-100"
    : undefined;
  return (
    <div className={cn(fromMd ? FRAME_GRID_FROM_MD : FRAME_GRID, className)}>
      <LineCorner
        dir="tl"
        corner={frameCorner("tl", corners)}
        className={cornerMute}
      />
      {connect ? <LineRun axis="x" align="start" /> : <span />}
      <LineCorner
        dir="tr"
        corner={frameCorner("tr", corners)}
        className={cornerMute}
      />
      {connect ? <LineRun axis="y" align="start" /> : <span />}
      <div
        className={cn(
          "min-h-0 min-w-0",
          inset === "flush" ? "p-0" : "p-5 md:p-7"
        )}
      >
        {children}
      </div>
      {connect ? <LineRun axis="y" align="end" /> : <span />}
      <LineCorner
        dir="bl"
        corner={frameCorner("bl", corners)}
        className={cornerMute}
      />
      {connect ? <LineRun axis="x" align="end" /> : <span />}
      <LineCorner
        dir="br"
        corner={frameCorner("br", corners)}
        className={cornerMute}
      />
    </div>
  );
}

export function LineMark({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <LineCorner dir="tl" corner="chamfer" className="mt-0.5 size-7 sm:size-7" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const RULE_TICK = 12;
const RULE_RUN = 80;
const RULE_STEP = 16;
const RULE_H = RULE_TICK + RULE_STEP;

export function LineRule({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { ref, box } = useBoxSize();
  const width = Math.max(box.w, RULE_RUN + RULE_STEP + 8);
  const d =
    width > 0
      ? hairlinePath([
          [0.5, 0.5],
          [0.5, RULE_TICK],
          [RULE_RUN, RULE_TICK],
          [RULE_RUN + RULE_STEP, RULE_TICK + RULE_STEP],
          [width - 0.5, RULE_TICK + RULE_STEP],
        ])
      : "";
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="min-w-0">{children}</div>
      <div ref={ref} className="w-full" aria-hidden>
        <svg
          width="100%"
          height={RULE_H}
          viewBox={`0 0 ${width} ${RULE_H}`}
          className="block overflow-visible"
          fill="none"
        >
          {d ? <Hairline d={d} opacity={0.5} /> : null}
        </svg>
      </div>
    </div>
  );
}

export function LineRail({
  children,
  className,
  align = "start",
}: {
  children: ReactNode;
  className?: string;
  /** Vertical align of copy beside the spine. */
  align?: "start" | "center" | "end";
}) {
  const { ref, box } = useBoxSize();
  const w = Math.max(box.w, 1);
  const h = Math.max(box.h, 1);
  const d =
    box.w > 0 && box.h > 0
      ? hairlinePath(
          [
            [w - 0.5, 0.5],
            [0.5, 0.5],
            [0.5, h - 0.5],
            [w - 0.5, h - 0.5],
          ],
          { corner: ["sharp", "chamfer"], radius: 12 }
        )
      : "";
  return (
    <div
      className={cn(
        "grid h-full grid-cols-[auto_minmax(0,1fr)] items-stretch gap-x-5 md:gap-x-8",
        className
      )}
    >
      <div
        ref={ref}
        className="h-full min-h-8 w-8 sm:w-14"
        aria-hidden
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="xMinYMin meet"
          className="block overflow-visible"
          fill="none"
        >
          {d ? <Hairline d={d} cap="square" opacity={0.5} /> : null}
        </svg>
      </div>
      <div
        className={cn(
          "flex min-h-0 min-w-0 flex-col gap-8 py-3",
          align === "end"
            ? "justify-end"
            : align === "center"
              ? "justify-center"
              : "justify-start"
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function LineFocus({
  children,
  className,
  span = false,
}: {
  children: ReactNode;
  className?: string;
  /** Hairline continues across the remaining row (About kicker). */
  span?: boolean;
}) {
  const { ref, box } = useBoxSize();
  const tailW = Math.max(box.w, 1);
  const tailH = 16;
  const lead = span
    ? hairlinePath([
        [10, 8],
        [39.5, 8],
      ])
    : hairlinePath([
        [10, 8],
        [26, 8],
        [39.5, 0.5],
      ]);
  const tail =
    span && box.w > 8
      ? hairlinePath([
          [0.5, 8],
          [Math.max(tailW - 14, 8), 8],
          [tailW - 0.5, 0.5],
        ])
      : "";

  return (
    <div className={cn("flex items-center", span && "w-full", className)}>
      <svg
        viewBox="0 0 40 16"
        className="h-4 w-10 shrink-0 overflow-visible"
        fill="none"
        aria-hidden
      >
        <rect
          x="1"
          y="4"
          width="8"
          height="8"
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          opacity={0.7}
        />
        <Hairline d={lead} opacity={0.7} />
      </svg>
      <div className={cn("min-w-0", span ? "shrink-0 px-3" : "pl-3")}>
        {children}
      </div>
      {span ? (
        <div ref={ref} className="min-w-8 flex-1" aria-hidden>
          <svg
            width="100%"
            height={tailH}
            viewBox={`0 0 ${tailW} ${tailH}`}
            className="block overflow-visible"
            fill="none"
          >
            {tail ? <Hairline d={tail} opacity={0.7} /> : null}
          </svg>
        </div>
      ) : null}
    </div>
  );
}
