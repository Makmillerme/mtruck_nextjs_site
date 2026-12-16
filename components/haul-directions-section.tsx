import SectionIntro from "@/components/section-intro";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

const DIRECTIONS = [
  {
    key: "cargo",
    image: "/images/hero.webp",
    object: "object-[32%_center]",
  },
  {
    key: "trailers",
    image: "/images/hero.webp",
    object: "object-[58%_center]",
  },
  {
    key: "special",
    image: "/images/hero.webp",
    object: "object-[78%_center]",
  },
] as const;

/** Homepage lookbook: what we import — before Custom Order. */
export default async function HaulDirectionsSection() {
  const t = await getTranslations("HaulDirections");

  return (
    <section
      id="haul-directions"
      aria-labelledby="haul-directions-heading"
      className="full-bleed bg-secondary"
    >
      <div className="page-container py-16 md:py-24">
        <SectionIntro
          id="haul-directions-heading"
          eyebrow={t("eyebrow")}
          title={t("title")}
          lede={t("subtitle")}
          align="start"
        />

        <Separator className="my-12 bg-foreground/10 lg:my-16" />

        <ol className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-px md:bg-foreground/10">
          {DIRECTIONS.map((item, index) => (
            <li key={item.key} className="bg-secondary">
              <Link
                href="#custom-order"
                className="group block outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <figure className="overflow-hidden bg-background">
                  <img
                    src={item.image}
                    alt=""
                    className={cn(
                      "h-56 w-full object-cover transition-opacity sm:h-64 md:h-72 lg:h-[32rem] group-hover:opacity-90",
                      item.object
                    )}
                  />
                </figure>
                <div className="flex flex-col gap-1.5 pt-5 md:px-4 md:pt-5 lg:px-7 lg:pt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    {String(index + 1).padStart(2, "0")} ·{" "}
                    {t(`directions.${item.key}.kicker`)}
                  </p>
                  <h3 className="text-lg font-black tracking-tight text-foreground transition-colors group-hover:text-foreground/80 lg:text-xl">
                    {t(`directions.${item.key}.title`)}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t(`directions.${item.key}.lede`)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
