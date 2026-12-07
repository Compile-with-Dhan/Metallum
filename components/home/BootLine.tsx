"use client";

import { useEffect, useState } from "react";

interface BootLineProps {
  text: string;
  active: boolean;
}

export function BootLine({ text, active }: BootLineProps) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (!active) return;

    const resetId = window.requestAnimationFrame(() => {
      setVisibleCount(0);
    });

    const stepMs = Math.max(25, Math.floor(1200 / Math.max(text.length, 1)));
    const intervalId = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= text.length) {
          window.clearInterval(intervalId);
          return prev;
        }
        return prev + 1;
      });
    }, stepMs);

    return () => {
      window.cancelAnimationFrame(resetId);
      window.clearInterval(intervalId);
    };
  }, [active, text]);

  if (!active) return null;

  return (
    <p
      aria-hidden="true"
      className="min-h-[1.25rem] font-mono text-[12px] font-semibold tracking-[0.16em] text-[var(--color-accent)] motion-reduce:hidden"
    >
      {text.slice(0, visibleCount)}
      {visibleCount < text.length ? "_" : ""}
    </p>
  );
}
