"use client";

import { useEffect, useState } from "react";

const SPEED_LINES = [
  { y: 12, x1: 8, x2: 46, ember: false },
  { y: 18, x1: 28, x2: 84, ember: true },
  { y: 24, x1: 14, x2: 58, ember: false },
  { y: 31, x1: 42, x2: 96, ember: false },
  { y: 37, x1: 20, x2: 72, ember: true },
  { y: 44, x1: 35, x2: 92, ember: false },
  { y: 50, x1: 10, x2: 64, ember: false },
  { y: 56, x1: 48, x2: 98, ember: true },
  { y: 63, x1: 18, x2: 76, ember: false },
  { y: 69, x1: 32, x2: 88, ember: false },
  { y: 76, x1: 12, x2: 56, ember: true },
  { y: 82, x1: 40, x2: 94, ember: false },
  { y: 88, x1: 22, x2: 68, ember: false },
  { y: 93, x1: 52, x2: 99, ember: false },
];

export function SpeedLinesBurst({ burstId }: { burstId: number }) {
  const [visibleBurst, setVisibleBurst] = useState(0);

  useEffect(() => {
    if (burstId === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;

    const startId = window.requestAnimationFrame(() => {
      setVisibleBurst(burstId);
    });
    const endTimer = window.setTimeout(() => {
      setVisibleBurst(0);
    }, 320);

    return () => {
      window.cancelAnimationFrame(startId);
      window.clearTimeout(endTimer);
    };
  }, [burstId]);

  if (visibleBurst === 0) return null;

  return (
    <div
      key={visibleBurst}
      aria-hidden="true"
      className="hud-speed-lines pointer-events-none fixed inset-0 z-30 hidden overflow-hidden lg:block"
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        {SPEED_LINES.map((line, index) => (
          <line
            key={index}
            x1={`${line.x1}`}
            y1={`${line.y}`}
            x2={`${line.x2}`}
            y2={`${line.y - 3}`}
            stroke={line.ember ? "#4169E1" : index % 3 === 0 ? "#6C8CFF" : "#C0C5CC"}
            strokeOpacity={line.ember ? 0.55 : 0.25}
            strokeWidth={line.ember ? "0.22" : "0.14"}
          />
        ))}
      </svg>
    </div>
  );
}
