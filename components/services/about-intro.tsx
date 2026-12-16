import AboutLineField from "@/components/services/about-line-field";
import SectionIntro from "@/components/section-intro";
import { LineFocus, LineFrame } from "@/components/visual/line-layout";
import type { IconType } from "react-icons";

export type AboutTile = {
  key: string;
  index: string;
  icon: IconType;
  title: string;
  text: string;
};

type AboutIntroProps = {
  eyebrow: string;
  title: string;
  lede: string;
  kicker: string;
  sign: string;
  tiles: readonly AboutTile[];
};

/** First fold on /services: navy, no photo, intro + hairline tiles. */
export default function AboutIntro({
  eyebrow,
  title,
  lede,
  kicker,
  sign,
  tiles,
}: AboutIntroProps) {
  return (
    <section
      id="about"
      aria-labelledby="services-about-heading"
      data-header-surface="dark"
      className="full-bleed relative -mt-14 overflow-hidden bg-[#061020] pt-16 text-background lg:-mt-16 lg:pt-20"
    >
      <AboutLineField />
      <div className="page-container relative z-10 w-full py-8 md:py-10">
        <LineFrame corners="pair" inset="flush">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <SectionIntro
                id="services-about-heading"
                titleAs="h1"
                layout="stack"
                align="start"
                tone="dark"
                eyebrow={eyebrow}
                title={title}
                lede={lede}
              />
              <p className="mt-5 font-mono text-xs font-medium uppercase tracking-[0.22em] text-background/40">
                {sign}
              </p>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-7">
              <LineFocus span>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-background/50">
                  {kicker}
                </p>
              </LineFocus>
              <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-sm bg-white/10 sm:grid-cols-2">
                {tiles.map(({ key, index, icon: Icon, title: tileTitle, text }) => (
                  <li
                    key={key}
                    className="flex flex-col gap-4 bg-[#061020] p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-3xl tabular-nums tracking-tight text-background/25">
                        {index}
                      </span>
                      <Icon className="size-4 text-background/50" aria-hidden />
                    </div>
                    <h3 className="text-lg font-black tracking-tight text-background">
                      {tileTitle}
                    </h3>
                    <p className="mt-auto text-sm leading-relaxed text-background/65">
                      {text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </LineFrame>
      </div>
    </section>
  );
}
