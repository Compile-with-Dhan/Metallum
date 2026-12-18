import { useId } from "react";

export type SocialPlatform =
  | "instagram"
  | "linkedin"
  | "youtube"
  | "facebook"
  | "globe";

export const SOCIAL_BULGE_BASE_CLASS =
  "transition-[transform,border-color,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform hover:z-20 hover:scale-[1.28] hover:-translate-y-1 lg:hover:translate-y-0 lg:hover:-translate-x-1.5 focus-visible:z-20 focus-visible:scale-[1.28] motion-reduce:hover:scale-100 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0";

export const SOCIAL_BRAND_HOVER_CLASS: Record<SocialPlatform, string> = {
  instagram:
    "hover:border-[#E1306C] hover:bg-[#E1306C]/15 hover:shadow-[0_0_18px_rgba(225,48,108,0.55)] focus-visible:border-[#E1306C] focus-visible:bg-[#E1306C]/15 focus-visible:shadow-[0_0_18px_rgba(225,48,108,0.55)]",
  linkedin:
    "hover:border-[#0A66C2] hover:bg-[#0A66C2]/15 hover:shadow-[0_0_18px_rgba(10,102,194,0.55)] focus-visible:border-[#0A66C2] focus-visible:bg-[#0A66C2]/15 focus-visible:shadow-[0_0_18px_rgba(10,102,194,0.55)]",
  youtube:
    "hover:border-[#FF0000] hover:bg-[#FF0000]/15 hover:shadow-[0_0_18px_rgba(255,0,0,0.55)] focus-visible:border-[#FF0000] focus-visible:bg-[#FF0000]/15 focus-visible:shadow-[0_0_18px_rgba(255,0,0,0.55)]",
  facebook:
    "hover:border-[#1877F2] hover:bg-[#1877F2]/15 hover:shadow-[0_0_18px_rgba(24,119,242,0.55)] focus-visible:border-[#1877F2] focus-visible:bg-[#1877F2]/15 focus-visible:shadow-[0_0_18px_rgba(24,119,242,0.55)]",
  globe:
    "hover:border-[#FF6A1A] hover:bg-[#FF6A1A]/15 hover:shadow-[0_0_18px_rgba(255,106,26,0.55)] focus-visible:border-[#FF6A1A] focus-visible:bg-[#FF6A1A]/15 focus-visible:shadow-[0_0_18px_rgba(255,106,26,0.55)]",
};

function MonochromeIcon({
  platform,
  fadeOnHover,
}: {
  platform: SocialPlatform;
  fadeOnHover: boolean;
}) {
  const cls = fadeOnHover
    ? "h-[18px] w-[18px] transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0"
    : "h-[18px] w-[18px]";

  if (platform === "instagram") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cls}
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }

  if (platform === "linkedin") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cls}
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }

  if (platform === "youtube") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cls}
      >
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
      </svg>
    );
  }

  if (platform === "facebook") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cls}
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cls}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function BrandedOverlayIcon({
  platform,
  igGradientId,
}: {
  platform: SocialPlatform;
  igGradientId: string;
}) {
  const cls =
    "pointer-events-none absolute inset-0 h-[18px] w-[18px] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100";

  if (platform === "instagram") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        className={cls}
      >
        <defs>
          <radialGradient id={igGradientId} cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#FEDA75" />
            <stop offset="25%" stopColor="#FA7E1E" />
            <stop offset="52%" stopColor="#D62976" />
            <stop offset="78%" stopColor="#962FBF" />
            <stop offset="100%" stopColor="#4F5BD5" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5.5" fill={`url(#${igGradientId})`} />
        <rect
          x="5.75"
          y="5.75"
          width="12.5"
          height="12.5"
          rx="3.75"
          stroke="#FFFFFF"
          strokeWidth="1.65"
        />
        <circle cx="12" cy="12" r="3.1" stroke="#FFFFFF" strokeWidth="1.65" />
        <circle cx="15.8" cy="8.2" r="1.05" fill="#FFFFFF" />
      </svg>
    );
  }

  if (platform === "linkedin") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        className={cls}
      >
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
        <circle cx="7.4" cy="7.5" r="1.35" fill="#FFFFFF" />
        <rect x="6.2" y="10.2" width="2.4" height="7.6" rx="0.3" fill="#FFFFFF" />
        <path
          d="M10.7 10.2h2.3v1.05c.55-.82 1.4-1.25 2.45-1.25 1.82 0 3.05 1.18 3.05 3.38v4.42h-2.4v-3.95c0-1.08-.45-1.72-1.35-1.72-.92 0-1.65.65-1.65 1.75v3.92h-2.4v-7.6z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (platform === "youtube") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        className={cls}
      >
        <path
          d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"
          fill="#FF0000"
        />
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="#FFFFFF" />
      </svg>
    );
  }

  if (platform === "facebook") {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        className={cls}
      >
        <circle cx="12" cy="12" r="10.2" fill="#1877F2" />
        <path
          d="M13.35 19.8v-6.75h2.25l.35-2.6h-2.6V8.8c0-.76.22-1.28 1.32-1.28h1.4V5.18c-.24-.03-1.08-.1-2.05-.1-2.03 0-3.42 1.24-3.42 3.52v1.85H8.3v2.6h2.3v6.75h2.75z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      className={cls}
    >
      <circle cx="12" cy="12" r="10" fill="#FF6A1A" />
      <line x1="2.4" y1="12" x2="21.6" y2="12" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M12 2.2a14.8 14.8 0 0 1 3.9 9.8 14.8 14.8 0 0 1-3.9 9.8 14.8 14.8 0 0 1-3.9-9.8 14.8 14.8 0 0 1 3.9-9.8z"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        fill="none"
      />
      <circle cx="12" cy="12" r="9.75" stroke="#FFFFFF" strokeWidth="1.25" fill="none" />
    </svg>
  );
}

export function SocialIcon({
  platform,
  branded = false,
}: {
  platform: SocialPlatform;
  branded?: boolean;
}) {
  const rawId = useId();
  const igGradientId = `${rawId.replace(/:/g, "")}-ig`;

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[18px] w-[18px] items-center justify-center"
    >
      <MonochromeIcon platform={platform} fadeOnHover={branded} />
      {branded ? (
        <BrandedOverlayIcon platform={platform} igGradientId={igGradientId} />
      ) : null}
    </span>
  );
}
