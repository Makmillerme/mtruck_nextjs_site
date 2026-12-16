import { Button } from "@/components/ui/button";
import { LuClock, LuMail, LuMapPin, LuNavigation } from "react-icons/lu";

type VisitFact = {
  label: string;
  value: string;
  href?: string | null;
};

type ContactVisitProps = {
  eyebrow: string;
  title: string;
  lede: string;
  address: VisitFact;
  hours: VisitFact;
  email: VisitFact;
  directionsLabel?: string;
  directionsHref?: string;
};

/** Light visit strip — hours / address / email as a row, not cards. */
export default function ContactVisit({
  eyebrow,
  title,
  lede,
  address,
  hours,
  email,
  directionsLabel,
  directionsHref,
}: ContactVisitProps) {
  const rows = [
    { key: "address", icon: LuMapPin, ...address },
    { key: "hours", icon: LuClock, ...hours },
    { key: "email", icon: LuMail, ...email },
  ] as const;

  return (
    <section
      aria-labelledby="contact-visit-heading"
      className="full-bleed bg-background"
    >
      <div className="page-container py-16 md:py-20">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="max-w-xl">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
              {eyebrow}
            </p>
            <h2
              id="contact-visit-heading"
              className="text-2xl font-black tracking-tight md:text-3xl"
            >
              {title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground lg:text-base">
              {lede}
            </p>
          </div>
          {directionsHref && directionsLabel ? (
            <Button asChild variant="outline" className="shrink-0">
              <a href={directionsHref} target="_blank" rel="noopener noreferrer">
                <LuNavigation className="size-4 shrink-0" aria-hidden />
                {directionsLabel}
              </a>
            </Button>
          ) : null}
        </div>

        <ul className="grid min-w-0 grid-cols-1 gap-8 border-t border-border pt-8 sm:grid-cols-3">
          {rows.map((row) => {
            const Icon = row.icon;
            const body = (
              <>
                <Icon
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  aria-hidden
                />
                <span className="whitespace-pre-line">{row.value}</span>
              </>
            );
            return (
              <li key={row.key} className="min-w-0">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {row.label}
                </p>
                {row.href ? (
                  <a
                    href={row.href}
                    className="inline-flex items-start gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {body}
                  </a>
                ) : (
                  <p className="inline-flex items-start gap-2 text-sm font-medium text-foreground">
                    {body}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
