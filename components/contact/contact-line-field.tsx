"use client";

import { HairMark } from "@/components/visual/octilinear-field";
import {
  contactArcPath,
  contactAtmosphere,
} from "@/lib/visual/contact-atmosphere";
import { useLayoutEffect, useRef, useState } from "react";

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

/**
 * Navy plate behind #contact-atmosphere — signal arcs, not about’s hatch.
 */
export default function ContactLineField() {
  const { ref, box } = useBoxSize();
  const ready = box.w > 8 && box.h > 8;
  const field = ready ? contactAtmosphere(box.w, box.h) : null;

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 overflow-hidden text-white"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_12%_78%,rgb(16_52_78_/_0.78)_0%,transparent_62%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(45%_40%_at_88%_28%,rgb(10_28_48_/_0.45)_0%,transparent_70%)]" />
      {field ? (
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${box.w} ${box.h}`}
          preserveAspectRatio="xMinYMin meet"
          className="absolute inset-0 size-full"
          fill="none"
        >
          {field.arcs.map((arc) => (
            <path
              key={arc.id}
              d={contactArcPath(arc.cx, arc.cy, arc.r, arc.start, arc.end)}
              stroke="currentColor"
              strokeWidth={1}
              strokeOpacity={arc.opacity}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {field.marks.map((mark) => (
            <HairMark
              key={`${mark.x}-${mark.y}`}
              x={mark.x}
              y={mark.y}
              size={mark.size}
              opacity={mark.opacity ?? 0.3}
            />
          ))}
        </svg>
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-r from-[#061020]/45 via-transparent to-[#061020]/35" />
    </div>
  );
}
