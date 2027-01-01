"use client";

import { useEffect, useState } from "react";

// Opening reveal: the name fills with molten metal, then the screen lifts.
export function ForgeLoader() {
  const [stage, setStage] = useState<"fill" | "lift" | "done">("fill");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lift = window.setTimeout(() => setStage("lift"), reduced ? 0 : 1800);
    const done = window.setTimeout(() => setStage("done"), reduced ? 0 : 2600);
    return () => {
      window.clearTimeout(lift);
      window.clearTimeout(done);
    };
  }, []);

  if (stage === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-[var(--color-bg)] transition-transform duration-700 ease-in-out motion-reduce:hidden ${stage === "lift" ? "pointer-events-none -translate-y-full" : ""}`}
    >
      <p className="forge-loader font-display text-[clamp(2.5rem,11vw,8rem)] font-bold uppercase leading-none">
        Metallum 8.0
      </p>
      <style>{`
        .forge-loader {
          color: transparent;
          background: linear-gradient(0deg, #9DB4FF, #5B7FEA 48%, #2a2d33 52%);
          background-size: 100% 220%;
          -webkit-background-clip: text;
          background-clip: text;
          animation: forge-fill 1.7s ease-in-out forwards;
        }
        @keyframes forge-fill { from { background-position: 0 0; } to { background-position: 0 100%; } }
      `}</style>
    </div>
  );
}
