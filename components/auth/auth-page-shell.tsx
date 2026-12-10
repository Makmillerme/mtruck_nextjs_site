import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AuthPageShellProps = {
  children: ReactNode;
  /** UI Lab: fixed preview height instead of filling main */
  preview?: boolean;
  className?: string;
};

/**
 * Auth atmosphere: fixed viewport photo (no layout height / no crop jump)
 * + content pane that fills main under the header without document scroll.
 */
export default function AuthPageShell({
  children,
  preview = false,
  className,
}: AuthPageShellProps) {
  if (preview) {
    return (
      <div
        className={cn(
          "relative flex min-h-[32rem] flex-col overflow-hidden rounded-sm border border-border",
          className
        )}
      >
        <div
          className="absolute inset-0"
          aria-hidden
          data-header-surface="dark"
        >
          <Image
            src="/images/hero.webp"
            alt=""
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8">
          {children}
        </div>
      </div>
    );
  }

  return (
    <>
      {/*
        Fixed to the viewport — never grows the document, never changes crop
        between sign-in / sign-up. id drives CSS first-paint + overflow lock.
      */}
      <div
        id="auth-atmosphere"
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden
      >
        <div className="absolute inset-0" data-header-surface="dark">
          <Image
            src="/images/hero.webp"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>
      </div>

      {/*
        Fills main under the sticky spacer (h-14 / lg:h-16). No -mt, no 100dvh
        under the spacer — that combo was overflowing the document and showing
        the Windows blue scrollbar.
      */}
      <div
        className={cn(
          "full-bleed relative z-10 flex min-h-0 flex-1 flex-col",
          className
        )}
      >
        <div className="page-content flex min-h-0 flex-1 flex-col items-center justify-center py-8">
          {children}
        </div>
      </div>
    </>
  );
}
