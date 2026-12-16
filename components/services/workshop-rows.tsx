import { LineRule } from "@/components/visual/line-layout";
import Image from "next/image";
import type { IconType } from "react-icons";

type Offer = {
  index: string;
  icon: IconType;
  title: string;
  description: string;
  body: string;
  features: readonly string[];
};

type WorkshopRowsProps = {
  groupLabel: string;
  groupHint: string;
  workshop: Offer;
  refit: Offer;
};

function OfferCopy({ offer }: { offer: Offer }) {
  const Icon = offer.icon;
  return (
    <div className="flex flex-col gap-4">
      <LineRule>
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm tabular-nums tracking-[0.18em] text-muted-foreground">
            {offer.index}
          </span>
          <Icon className="size-4 text-muted-foreground" aria-hidden />
        </div>
        <h2 className="mt-3 text-2xl font-black tracking-tight text-foreground lg:text-3xl">
          {offer.title}
        </h2>
      </LineRule>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground lg:text-base">
        {offer.description}
      </p>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
        {offer.body}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {offer.features.map((feature) => (
          <li
            key={feature}
            className="rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground sm:text-sm"
          >
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Alternating horizontal rows for workshop + refit. */
export default function WorkshopRows({
  groupLabel,
  groupHint,
  workshop,
  refit,
}: WorkshopRowsProps) {
  return (
    <section
      id="workshop"
      aria-labelledby="services-workshop-heading"
      className="full-bleed scroll-mt-16 bg-background"
    >
      <div className="page-container py-16 md:py-24">
        <div className="mb-10 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <p
            id="services-workshop-heading"
            className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground"
          >
            {groupLabel}
          </p>
          <p className="max-w-md text-sm text-muted-foreground sm:text-right">
            {groupHint}
          </p>
        </div>

        <div className="flex flex-col gap-10 lg:gap-14">
          <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="relative aspect-square overflow-hidden rounded-sm lg:col-span-5">
              <Image
                src="/images/workshop.webp"
                alt=""
                fill
                className="object-cover object-[55%_40%]"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>
            <div className="lg:col-span-7">
              <OfferCopy offer={workshop} />
            </div>
          </article>

          <article className="grid items-center gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-14">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <OfferCopy offer={refit} />
            </div>
            <div className="order-1 flex aspect-square items-center justify-center rounded-sm bg-foreground lg:order-2 lg:col-span-5">
              <span className="font-mono text-7xl font-medium tabular-nums tracking-tight text-background/25 sm:text-8xl lg:text-9xl">
                {refit.index}
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
