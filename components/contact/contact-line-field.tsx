"use client";

import {
  Hairline,
  HairMark,
  hairlinePath,
} from "@/components/visual/octilinear-field";
import { contactAtmosphere } from "@/lib/visual/contact-atmosphere";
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

/** Octilinear yard on navy. Measured in CSS px so 45° / chamfer stay true. */
export default function ContactLineField() {
  const { ref, box } = useBoxSize();
  const ready = box.w > 8 && box.h > 8;
  const field = ready ? contactAtmosphere(box.w, box.h) : null;

  return (
    <div
      ref={ref}
      data-header-surface="dark"
      className="pointer-events-none absolute inset-0 overflow-hidden text-white"
      aria-hidden
    >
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
              opacity={0.4}
            />
          ))}
        </svg>
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-r from-[#061020]/50 via-[#061020]/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#061020]/35 to-transparent" />
    </div>
  );
}
