import Link from "next/link";
import { Header } from "@/components/Header";
import { siteContent } from "@/content/site";

export default function NotFound() {
  return (
    <>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-20 mx-auto w-full max-w-[1100px] flex-1 px-4 pb-10 pt-20 outline-none md:pb-16 md:pt-24"
      >
        <section className="hud-card-clip w-full min-w-0 max-w-[560px] bg-[var(--color-border)] p-[1px]">
          <div className="hud-card-clip space-y-5 bg-[var(--color-surface)] p-4 sm:p-8">
            <p className="font-mono text-[12px] font-semibold tracking-[0.14em] text-[var(--color-accent)]">
              {siteContent.errors.notFoundCode}
            </p>

            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-8 w-[3px] -skew-x-12 bg-[var(--color-accent)] motion-reduce:skew-x-0 sm:h-10"
              />
              <h1 className="-skew-x-6 font-display text-[36px] font-bold uppercase leading-[0.95] text-[var(--color-text)] motion-reduce:skew-x-0 md:text-[48px]">
                {siteContent.errors.notFoundTitle}
              </h1>
            </div>

            <p className="text-[16px] text-[var(--color-muted)]">
              {siteContent.errors.notFoundText}
            </p>

            <div>
              <Link
                href="/"
                className="btn-3d-primary inline-flex min-h-11 items-center bg-[var(--color-accent)] px-5 py-2.5 font-mono text-[13px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]"
              >
                {siteContent.errors.backHomeLabel}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
