"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import type { EventItem } from "@/content/events";
import { siteContent } from "@/content/site";
import { socialContent } from "@/content/social";
import { AboutPanel } from "./panels/AboutPanel";
import { CategoryList, ContactForm, Stats, TiltFrame, Toolkit } from "./Showcase";
import { EventsScroll } from "./EventsScroll";
import { SponsorsPanel } from "./panels/SponsorsPanel";
import { TeamPanel } from "./panels/TeamPanel";
import type { LivePanelSectionsProp } from "./PanelShell";

// Add files under public/ and list them here; the gallery appears once there is one.
const GALLERY: { src: string; alt: string }[] = [];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.animate(
          [
            { opacity: 0.2, transform: "perspective(1200px) rotateX(8deg) translateY(60px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 800, easing: "cubic-bezier(.2,.7,.2,1)" }
        );
        observer.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} id={id} className="mx-auto w-full max-w-5xl scroll-mt-20 px-5 py-20 sm:py-28">
      <header className="mb-12 text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.3em] text-[var(--color-accent)]">Metallum 8.0</p>
        <h2 className="mt-3 text-balance text-[clamp(2.4rem,8vw,5.5rem)] font-black uppercase leading-[0.95] tracking-tight text-[var(--color-text)]">
          {title}
        </h2>
        <span aria-hidden="true" className="mx-auto mt-6 block h-1.5 w-28 rounded-full bg-[var(--color-accent)]" />
      </header>
      {children}
    </section>
  );
}

const LINKS = ["events", "team", "about", "contact"];

export function ForgeSections({
  events,
  siteSections,
}: {
  events?: EventItem[];
  siteSections?: LivePanelSectionsProp;
}) {
  const [photo, setPhoto] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (photo !== null && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [photo]);

  const links = socialContent.links.filter((l) => l.href.trim().length > 0);

  return (
    <div className="relative z-[25] border-t border-[#4169E1]/50 bg-[var(--color-bg)]/30 bg-[radial-gradient(60%_30%_at_80%_10%,rgba(65,105,225,0.12),transparent),radial-gradient(50%_25%_at_10%_55%,rgba(59,130,246,0.12),transparent)] text-[var(--color-text)]">
      <Section id="glance" title="At a glance">
        <Stats events={events} />
      </Section>

      <Section id="craft" title="Born in the furnace">
        <div className="grid gap-10 md:grid-cols-3">
          {[
            ["Materials", "Metals, alloys and the science of how they behave."],
            ["Innovation", "New ideas, tested against real engineering problems."],
            ["Competition", "Events that put your skills under heat and pressure."],
          ].map(([title, text]) => (
            <div key={title} className="border-b border-[var(--color-border)] pb-6">
              <span aria-hidden="true" className="mb-4 block h-2.5 w-2.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_14px_var(--color-accent)]" />
              <h3 className="text-[20px] font-semibold">{title}</h3>
              <p className="mt-2 text-[15px] text-[var(--color-muted)]">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="about" title="More than a festival. A materials revolution.">
        <TiltFrame />
        <AboutPanel />
      </Section>

      <Section id="categories" title="What we offer">
        <CategoryList />
      </Section>

      <EventsScroll events={events} />

      {GALLERY.length > 0 ? (
        <Section id="gallery" title="Gallery">
          <div className="columns-2 gap-4 md:columns-3">
            {GALLERY.map((item, i) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setPhoto(i)}
                className="mb-4 block w-full overflow-hidden rounded-[8px] border border-[var(--color-border)]"
              >
                <Image src={item.src} alt={item.alt} width={800} height={600} className="h-auto w-full transition-transform duration-500 hover:scale-110" />
              </button>
            ))}
          </div>
          <dialog
            ref={dialogRef}
            onClose={() => setPhoto(null)}
            onClick={() => dialogRef.current?.close()}
            className="m-auto max-w-[92vw] bg-transparent backdrop:bg-black/90"
          >
            {photo !== null ? (
              <Image src={GALLERY[photo].src} alt={GALLERY[photo].alt} width={1600} height={1200} className="h-auto max-h-[88vh] w-auto" />
            ) : null}
          </dialog>
        </Section>
      ) : null}

      <Section id="sponsors" title="Our sponsors">
        <SponsorsPanel config={siteSections?.sponsors} />
      </Section>

      <Section id="team" title="The people behind it">
        <TeamPanel config={siteSections?.team} />
      </Section>

      <Toolkit />

      <Section id="contact" title="Get in touch">
        <ContactForm email={siteSections?.sponsors?.contactEmail} />
      </Section>

      <footer className="border-t border-[var(--color-border)] px-5 py-16 text-center">
        <p className="font-display text-[clamp(2.5rem,11vw,7rem)] font-bold uppercase leading-none">Metallum 8.0</p>
        <p className="mt-3 text-[var(--color-muted)]">The future is forged. IIEST Shibpur.</p>
        <nav aria-label="Footer" className="mt-8 flex flex-wrap justify-center gap-6">
          {LINKS.map((id) => (
            <a key={id} href={`#${id}`} className="capitalize hover:text-[var(--color-accent)]">{id}</a>
          ))}
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--color-accent)]">{l.label}</a>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="mt-10 min-h-11 rounded-[14px] border border-[#4169E1] px-5 font-semibold text-[var(--color-accent)]"
        >
          Back to top
        </button>
      </footer>
    </div>
  );
}
