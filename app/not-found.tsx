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
        className="relative z-10 mx-auto flex w-full max-w-[1220px] flex-1 items-center justify-center px-4 pb-16 pt-28 outline-none"
      >
        <section className="glass-panel w-full max-w-[560px] space-y-5 rounded-3xl p-6 text-center sm:p-10">
          <p className="editorial-eyebrow">
            {siteContent.errors.notFoundCode}
          </p>
          <h1 className="editorial-heading text-[40px] sm:text-[52px]">
            {siteContent.errors.notFoundTitle}
            <span className="text-[var(--color-accent)]">.</span>
          </h1>
          <span aria-hidden="true" className="editorial-bar mx-auto block" />
          <p className="text-[16px] text-[var(--color-muted)]">
            {siteContent.errors.notFoundText}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="glass-pill-solid inline-flex min-h-11 items-center px-6 py-2.5 text-[13px] font-bold uppercase tracking-[0.1em]"
            >
              {siteContent.errors.backHomeLabel}
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
