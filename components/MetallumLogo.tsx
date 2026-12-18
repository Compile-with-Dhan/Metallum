"use client";

import { useId } from "react";

export function MetallumLogo({
  className = "h-7 w-7",
  variant = "brand",
}: {
  className?: string;
  variant?: "brand" | "metallic";
}) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const steelId = `${uid}-steel`;
  const emberId = `${uid}-ember`;
  const isMetallic = variant === "metallic";

  return (
    <svg
      viewBox="0 0 40 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {isMetallic ? (
        <defs>
          <linearGradient id={steelId} x1="0%" y1="0%" x2="25%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="38%" stopColor="#E6DDD0" />
            <stop offset="72%" stopColor="#A8957E" />
            <stop offset="100%" stopColor="#7B634B" />
          </linearGradient>
          <linearGradient id={emberId} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFF1CC" />
            <stop offset="48%" stopColor="#E5A95C" />
            <stop offset="100%" stopColor="#FF6A1A" />
          </linearGradient>
        </defs>
      ) : null}

      <path
        d="M10.5 3H13.6L8.3 33H2.3L6.9 7.2Z"
        fill={isMetallic ? `url(#${steelId})` : "currentColor"}
      />
      <path
        d="M31.4 3H37.6L33.1 28.8L29.5 33H26.0Z"
        fill={isMetallic ? `url(#${steelId})` : "currentColor"}
      />
      <path
        d="M16.1 4.5L20.6 14.2L28.7 4.5L27.25 12.6L18.7 25.6L14.65 12.6Z"
        fill={isMetallic ? `url(#${emberId})` : "var(--color-accent)"}
      />
    </svg>
  );
}
