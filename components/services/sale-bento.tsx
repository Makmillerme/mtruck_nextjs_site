import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import type { IconType } from "react-icons";
import { LuCheck } from "react-icons/lu";

type Offer = {
  index: string;
  icon: IconType;
  title: string;
  description: string;
  body: string;
  features: readonly string[];
};

type SaleBentoProps = {
  groupLabel: string;
  groupHint: string;
  sale: Offer;
  finance: Offer;
  catalogLabel: string;
};

/** Asymmetric commerce bento: wide sale panel + navy finance rail. */
export default function SaleBento({
  groupLabel,
  groupHint,
  sale,
  finance,
  catalogLabel,
}: SaleBentoProps) {
  const SaleIcon = sale.icon;
  const FinanceIcon = finance.icon;

  return (
    <section
      id="sale"
      aria-labelledby="services-commerce-heading"
      className="full-bleed scroll-mt-16 bg-secondary"
    >
      <div className="page-container py-16 md:py-24">
        <div className="mb-10 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <p
            id="services-commerce-heading"
            className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground"
          >
            {groupLabel}
          </p>
          <p className="max-w-md text-sm text-muted-foreground sm:text-right">
            {groupHint}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          <article className="flex flex-col overflow-hidden rounded-sm border border-border bg-background lg:col-span-7">
            <div className="relative h-36 w-full sm:h-44">
              <Image
                src="/images/hero.webp"
                alt=""
                fill
                className="object-cover object-[78%_center]"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
            <div className="flex flex-1 flex-col gap-4 p-6 lg:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-sm border border-border bg-secondary">
                  <SaleIcon className="size-5" aria-hidden />
                </span>
                <span className="font-mono text-sm tabular-nums tracking-[0.18em] text-muted-foreground">
                  {sale.index}
                </span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-foreground lg:text-3xl">
                {sale.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground lg:text-base">
                {sale.description}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {sale.body}
              </p>
              <ul className="mt-2 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-border pt-5 sm:grid-cols-2">
                {sale.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-foreground"
                  >
                    <LuCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article
            data-header-surface="dark"
            className="flex flex-col justify-between rounded-sm bg-foreground p-6 text-background lg:col-span-5 lg:p-8"
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-sm border border-background/25 bg-background/10">
                  <FinanceIcon className="size-5" aria-hidden />
                </span>
                <span className="font-mono text-4xl font-medium tabular-nums tracking-tight text-background/40 lg:text-5xl">
                  {finance.index}
                </span>
              </div>
              <h2 className="text-2xl font-black tracking-tight lg:text-3xl">
                {finance.title}
              </h2>
              <p className="text-sm leading-relaxed text-background/70 lg:text-base">
                {finance.description}
              </p>
              <p className="text-sm leading-relaxed text-background/65">
                {finance.body}
              </p>
              <ul className="space-y-3 border-t border-background/15 pt-5">
                {finance.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-background"
                  >
                    <LuCheck
                      className="mt-0.5 size-4 shrink-0 text-background/80"
                      aria-hidden
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/products">{catalogLabel}</Link>
              </Button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
