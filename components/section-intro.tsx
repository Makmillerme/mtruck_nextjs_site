import { cn } from "@/lib/utils";

/** 12-col section intro. `start` = title left / lede right. `end` = lede left / title right. */
export default function SectionIntro({
  id,
  eyebrow,
  title,
  lede,
  align = "start",
  tone = "light",
  titleAs = "h2",
  layout = "chessboard",
  className,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  lede?: string;
  align?: "start" | "end";
  tone?: "light" | "dark";
  /** Page-level intros use h1; section teasers stay h2. */
  titleAs?: "h1" | "h2";
  /**
   * `chessboard` — full-bleed 12-col title/lede split (homepage sections).
   * `stack` — vertical stack for narrow columns (split heroes / CTA rails).
   */
  layout?: "chessboard" | "stack";
  className?: string;
}) {
  const end = align === "end";
  const dark = tone === "dark";
  const TitleTag = titleAs;
  const stack = layout === "stack";

  const eyebrowClass = cn(
    "mb-3 font-mono text-xs font-medium uppercase tracking-[0.22em]",
    dark ? "text-background/60" : "text-muted-foreground"
  );
  const titleClass = cn(
    "text-3xl font-black tracking-tight md:text-4xl lg:text-[2.75rem] lg:leading-[1.12]",
    dark ? "text-background" : "text-foreground"
  );
  const ledeClass = cn(
    "max-w-xl text-base leading-relaxed lg:text-lg",
    dark ? "text-background/70" : "text-muted-foreground",
    !stack && "lg:col-span-7",
    !stack && (end ? "lg:col-start-1 lg:row-start-1" : "lg:justify-self-end")
  );

  if (stack) {
    return (
      <header className={cn("flex flex-col gap-4", end && "items-end text-right", className)}>
        <div>
          <p className={eyebrowClass}>{eyebrow}</p>
          <TitleTag id={id} className={titleClass}>
            {title}
          </TitleTag>
        </div>
        {lede ? <p className={ledeClass}>{lede}</p> : null}
      </header>
    );
  }

  return (
    <header
      className={cn(
        "grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-16",
        className
      )}
    >
      <div
        className={cn(
          "lg:col-span-5",
          end && "lg:col-start-8 lg:text-right"
        )}
      >
        <p className={eyebrowClass}>{eyebrow}</p>
        <TitleTag id={id} className={titleClass}>
          {title}
        </TitleTag>
      </div>
      {lede ? <p className={ledeClass}>{lede}</p> : null}
    </header>
  );
}
