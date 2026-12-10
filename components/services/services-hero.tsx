import SectionIntro from "@/components/section-intro";
import { LineRail } from "@/components/visual/line-layout";
import Image from "next/image";

type ServicesHeroProps = {
  eyebrow: string;
  title: string;
  lede: string;
};

/** Page hero: copy on a continuous rail, photo without ornament. */
export default function ServicesHero({
  eyebrow,
  title,
  lede,
}: ServicesHeroProps) {
  return (
    <section
      aria-labelledby="services-page-heading"
      className="full-bleed bg-background"
    >
      <div className="page-container py-16 md:py-24">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-end lg:col-span-5">
            <LineRail>
              <SectionIntro
                id="services-page-heading"
                titleAs="h2"
                layout="stack"
                align="start"
                eyebrow={eyebrow}
                title={title}
                lede={lede}
              />
            </LineRail>
          </div>

          <div className="relative min-h-[280px] overflow-hidden rounded-sm lg:col-span-7 lg:min-h-[360px]">
            <Image
              src="/images/hero.webp"
              alt=""
              fill
              priority
              className="object-cover object-[70%_center]"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
