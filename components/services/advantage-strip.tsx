import SectionIntro from "@/components/section-intro";
import { LineFrame } from "@/components/visual/line-layout";
import { cn } from "@/lib/utils";
import type { IconType } from "react-icons";

type Advantage = {
  key: string;
  icon: IconType;
  title: string;
  description: string;
};

type AdvantageStripProps = {
  eyebrow: string;
  title: string;
  lede: string;
  items: readonly Advantage[];
};

/** Hairline 4-col proof strip — no bordered squares. */
export default function AdvantageStrip({
  eyebrow,
  title,
  lede,
  items,
}: AdvantageStripProps) {
  return (
    <section
      aria-labelledby="services-advantages-heading"
      className="full-bleed bg-secondary"
    >
      <div className="page-container py-16 md:py-24">
        <LineFrame corners="pair" inset="flush">
          <SectionIntro
            id="services-advantages-heading"
            align="start"
            eyebrow={eyebrow}
            title={title}
            lede={lede}
          />

          <ul className="mt-12 grid grid-cols-1 border-t border-border sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {items.map(({ key, icon: Icon, title: itemTitle, description }, index) => (
            <li
              key={key}
              className={cn(
                "flex flex-col gap-4 border-border py-8",
                "border-b last:border-b-0",
                "sm:border-b-0 sm:px-6 sm:py-10 sm:odd:border-r",
                "lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0",
                index < 2 && "sm:border-b"
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-3xl tabular-nums tracking-tight text-foreground/25">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Icon className="size-4 text-muted-foreground" aria-hidden />
              </div>
              <h3 className="text-lg font-black tracking-tight text-foreground">
                {itemTitle}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
          </ul>
        </LineFrame>
      </div>
    </section>
  );
}
