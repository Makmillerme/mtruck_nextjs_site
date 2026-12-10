"use client";

import {
  Hairline,
  HairMark,
  hairlinePath,
} from "@/components/visual/octilinear-field";
import { aboutAtmosphere } from "@/lib/visual/about-atmosphere";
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

/** Octilinear plate behind #about. Not the /contact yard. */
export default function AboutLineField() {
  const { ref, box } = useBoxSize();
  const ready = box.w > 8 && box.h > 8;
  const field = ready ? aboutAtmosphere(box.w, box.h) : null;

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 overflow-hidden text-white"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_18%_42%,rgb(18_42_68_/_0.72)_0%,transparent_58%)]" />
      {field ? (
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${box.w} ${box.h}`}
          preserveAspectRatio="xMinYMin meet"
          className="absolute inset-0 size-full"
          fill="none"
        >
          {field.strokes.map((stroke) => (
            <Hairline
              key={stroke.id}
              d={hairlinePath(stroke.points, {
                corner: stroke.corner,
                radius: stroke.radius,
                closed: stroke.closed,
              })}
              opacity={stroke.opacity}
            />
          ))}
          {field.marks.map((mark) => (
            <HairMark
              key={`${mark.x}-${mark.y}`}
              x={mark.x}
              y={mark.y}
              size={mark.size}
              opacity={0.35}
            />
          ))}
        </svg>
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-r from-[#061020]/35 via-transparent to-[#061020]/20" />
    </div>
  );
}
