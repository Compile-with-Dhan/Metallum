"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { eventsContent, type EventItem } from "@/content/events";
import { sponsorsContent } from "@/content/sponsors";

const PANEL =
  "rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-md";

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const u = Math.max(0, Math.min(1, (now - start) / 1400));
        setValue(Math.round(to * (1 - (1 - u) ** 3)));
        if (u < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return (
    <p ref={ref} className="text-[clamp(2.5rem,8vw,4.5rem)] font-black text-[var(--color-accent)]">{value}</p>
  );
}

export function Stats({ events = eventsContent.items }: { events?: EventItem[] }) {
  return (
    <div className="grid gap-4 text-center sm:grid-cols-2">
      {[
        ["Events", events.length],
        ["Event categories", eventsContent.categories.length],
      ].map(([label, count]) => (
        <div key={label} className={`p-6 ${PANEL}`}>
          <CountUp to={Number(count)} />
          <p className="text-[13px] uppercase tracking-[0.2em] text-[var(--color-muted)]">{label}</p>
        </div>
      ))}
    </div>
  );
}

// A framed block you can tilt and turn with a finger or mouse.
export function TiltFrame() {
  function tilt(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 36}deg) rotateX(${-y * 26}deg)`;
  }
  return (
    <div
      onPointerMove={tilt}
      onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
      className="mx-auto mb-10 flex aspect-[4/5] w-[min(78vw,320px)] touch-pan-y flex-col items-center justify-center rounded-[28px] border border-[var(--color-accent)] bg-[linear-gradient(160deg,color-mix(in_srgb,#4169E1_35%,var(--color-surface)),var(--color-surface)_70%)] text-[var(--color-text)] shadow-[0_30px_60px_-20px_rgba(65,105,225,0.8)] transition-transform duration-200 [transform-style:preserve-3d] motion-reduce:!transform-none"
    >
      <p className="text-[96px] font-black leading-none [transform:translateZ(60px)]">8.0</p>
      <p className="mt-2 text-[20px] font-bold uppercase tracking-[0.3em] [transform:translateZ(40px)]">Metallum</p>
      <p className="mt-6 text-[13px] text-[var(--color-muted)] [transform:translateZ(20px)]">Drag or hover the frame</p>
    </div>
  );
}

export function CategoryList() {
  return (
    <ol className="space-y-3">
      {eventsContent.categories.map((category, i) => (
        <li key={category}>
          <a
            href="#events"
            className={`group flex items-center gap-5 p-5 transition-transform duration-300 hover:border-[var(--color-accent)] hover:[transform:perspective(900px)_rotateX(10deg)_translateY(-4px)] motion-reduce:hover:[transform:none] ${PANEL}`}
          >
            <span className="text-[28px] font-black text-[var(--color-accent)]">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 text-[clamp(1.1rem,4vw,1.8rem)] font-bold uppercase">{category}</span>
            <span aria-hidden="true" className="text-[24px] transition-transform group-hover:translate-x-2">↗</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

// Two identical halves sliding left make an endless strip
export function Toolkit() {
  const words = [...eventsContent.categories, "Metallurgy", "Materials science", "Innovation"];
  return (
    <div className="overflow-hidden border-y border-[var(--color-border)] py-6">
      <div className="forge-marquee flex w-max">
        {[0, 1].map((half) => (
          <ul key={half} aria-hidden={half === 1} className="flex gap-4 pr-4">
            {words.map((word) => (
              <li key={word} className={`whitespace-nowrap px-7 py-4 text-[18px] font-bold uppercase ${PANEL}`}>{word}</li>
            ))}
          </ul>
        ))}
      </div>
      <style>{`
        .forge-marquee { animation: forge-slide 30s linear infinite; }
        .forge-marquee:hover { animation-play-state: paused; }
        @keyframes forge-slide { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .forge-marquee { animation: none; } }
      `}</style>
    </div>
  );
}

export function ContactForm({ email = sponsorsContent.contactEmail }: { email?: string }) {
  if (!email.includes("@")) {
    return <p className="text-center text-[var(--color-muted)]">Contact details will be announced soon.</p>;
  }
  // Opens the visitor's own mail app with the message filled in
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const body = `${data.get("message")}\n\nFrom: ${data.get("name")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent("Metallum 8.0 enquiry")}&body=${encodeURIComponent(body)}`;
  }
  const field =
    "w-full rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text)]";
  return (
    <form onSubmit={send} className={`mx-auto max-w-xl space-y-4 p-6 ${PANEL}`}>
      <input name="name" required aria-label="Your name" placeholder="Your name" className={field} />
      <textarea name="message" required rows={4} aria-label="Message" placeholder="Message" className={field} />
      <button type="submit" className="min-h-12 w-full rounded-full bg-[var(--color-accent)] font-bold uppercase text-[var(--color-accent-text)] shadow-[0_0_24px_rgba(65,105,225,0.55)]">
        Open in email
      </button>
    </form>
  );
}
