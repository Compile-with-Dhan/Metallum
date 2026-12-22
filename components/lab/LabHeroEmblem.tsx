"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Countdown } from "@/components/Countdown";

interface LabHeroEmblemProps {
  eventName: string;
  editionNumber: string;
  eyebrow: string;
  editionMeta: string;
  disciplineLine: string;
  mottoLine: string;
  dateRangeDisplay: string;
  startDateIso: string;
  isLight: boolean;
  countdownCopy: {
    heading: string;
    liveMessage: string;
    tbaNote: string;
    labels: {
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
    };
  };
  ctaLabel: string;
  onExplore: () => void;
  interactive: boolean;
}

const SWASH_TOP_LEFT =
  "M106 86 C126 46 168 42 198 62 C172 48 130 52 106 86 Z";
const SWASH_UNDERLINE =
  "M246 176 C392 166 568 168 742 154 C782 150 802 166 772 179 C754 186 742 176 756 167";
const STAR_GLINT =
  "M756 42 L758.5 51.5 L768 54 L758.5 56.5 L756 66 L753.5 56.5 L744 54 L753.5 51.5 Z";

export function LabHeroEmblem({
  eventName,
  editionNumber,
  eyebrow,
  editionMeta,
  disciplineLine,
  mottoLine,
  dateRangeDisplay,
  startDateIso,
  isLight,
  countdownCopy,
  ctaLabel,
  onExplore,
  interactive,
}: LabHeroEmblemProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const rawId = useId();
  const uid = rawId.replace(/:/g, "");
  const metalId = `${uid}-metal`;
  const rimId = `${uid}-rim`;
  const sheenId = `${uid}-sheen`;
  const shadowId = `${uid}-shadow`;
  const maskId = `${uid}-mask`;

  return (
    <section
      aria-label={`${eventName} ${editionNumber}`}
      className={
        interactive
          ? "lab-emblem-stage relative z-20 flex w-full flex-1 flex-col items-center justify-center px-4 pb-6 pt-16 text-center md:px-16 lg:px-28 lg:pb-1 lg:pt-1"
          : "lab-emblem-stage pointer-events-none relative z-20 flex w-full flex-1 flex-col items-center justify-center px-4 pb-6 pt-16 text-center md:px-16 lg:px-28 lg:pb-1 lg:pt-1"
      }
    >
      <div className="lab-emblem-3d relative flex w-full min-w-0 max-w-[740px] flex-col items-center gap-2.5 sm:gap-4 lg:gap-2.5">
        <div
          aria-hidden="true"
          className="lab-hero-sky-veil pointer-events-none absolute left-1/2 top-[38%] -z-10 h-[320px] w-[340px] -translate-x-1/2 -translate-y-1/2 sm:h-[460px] sm:w-[680px] lg:h-[520px] lg:w-[820px]"
        />

        <p className="lab-serif-font lab-hero-eyebrow text-[10px] font-semibold uppercase tracking-[0.28em] sm:text-[12px] sm:tracking-[0.34em]">
          {eyebrow}
        </p>

        <h1 className="sr-only">{`${eventName} ${editionNumber}`}</h1>

        {!imageFailed ? (
          <Image
            src="/images/lab-metallum-wordmark.webp"
            alt=""
            aria-hidden="true"
            width={585}
            height={211}
            priority
            unoptimized
            onError={() => setImageFailed(true)}
            className="h-auto w-[min(84vw,300px)] select-none object-contain drop-shadow-[0_10px_26px_rgba(0,0,0,0.82)] sm:w-[440px] lg:w-[560px]"
          />
        ) : (
          <svg
            viewBox="0 0 920 220"
            aria-hidden="true"
            className="h-auto w-full max-w-[330px] overflow-visible sm:max-w-[540px] lg:max-w-[700px]"
          >
            <defs>
              <linearGradient id={metalId} x1="0%" y1="0%" x2="0%" y2="100%">
                {isLight ? (
                  <>
                    <stop offset="0%" stopColor="#1C1714" />
                    <stop offset="36%" stopColor="#4A3728" />
                    <stop offset="70%" stopColor="#8F5224" />
                    <stop offset="100%" stopColor="#241B15" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#FFFDF8" />
                    <stop offset="28%" stopColor="#E6DDD0" />
                    <stop offset="54%" stopColor="#B29D84" />
                    <stop offset="78%" stopColor="#F2C686" />
                    <stop offset="100%" stopColor="#6C523B" />
                  </>
                )}
              </linearGradient>

              <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
                {isLight ? (
                  <>
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
                    <stop offset="50%" stopColor="#D8A86C" stopOpacity="0.52" />
                    <stop offset="100%" stopColor="#241B15" stopOpacity="0.32" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.9" />
                    <stop offset="52%" stopColor="#F2C686" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#FFFDF8" stopOpacity="0.22" />
                  </>
                )}
              </linearGradient>

              <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="15%">
                <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0" />
                <stop offset="50%" stopColor="#FFFDF5" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FFFDF5" stopOpacity="0" />
              </linearGradient>

              <filter id={shadowId} x="-10%" y="-20%" width="120%" height="150%">
                <feDropShadow
                  dx="0"
                  dy={isLight ? "3" : "6"}
                  stdDeviation={isLight ? "5" : "6"}
                  floodColor={isLight ? "#FFFFFF" : "#05070A"}
                  floodOpacity={isLight ? "0.72" : "0.84"}
                />
              </filter>

              <mask id={maskId}>
                <text
                  x="460"
                  y="148"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  style={{
                    fontFamily: "var(--font-lab-script), Georgia, serif",
                    fontStyle: "italic",
                    fontWeight: 700,
                    letterSpacing: "-0.015em",
                  }}
                >
                  <tspan fontSize="158">M</tspan>
                  <tspan fontSize="132" dx="-4">
                    etallum
                  </tspan>
                </text>
                <path d={SWASH_TOP_LEFT} fill="#FFFFFF" />
                <path
                  d={SWASH_UNDERLINE}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path d={STAR_GLINT} fill="#FFFFFF" />
              </mask>
            </defs>

            <g filter={`url(#${shadowId})`}>
              <text
                x="460"
                y="148"
                textAnchor="middle"
                fill={`url(#${metalId})`}
                stroke={`url(#${rimId})`}
                strokeWidth="0.9"
                style={{
                  fontFamily: "var(--font-lab-script), Georgia, serif",
                  fontStyle: "italic",
                  fontWeight: 700,
                  letterSpacing: "-0.015em",
                }}
              >
                <tspan fontSize="158">M</tspan>
                <tspan fontSize="132" dx="-4">
                  etallum
                </tspan>
              </text>

              <path d={SWASH_TOP_LEFT} fill={`url(#${metalId})`} />
              <path
                d={SWASH_UNDERLINE}
                fill="none"
                stroke={`url(#${metalId})`}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path d={STAR_GLINT} fill={isLight ? "#8F5224" : "#FFF1CC"} />
            </g>

            <g mask={`url(#${maskId})`} pointerEvents="none">
              <rect
                className="lab-svg-sheen-rect"
                x="0"
                y="-10"
                width="240"
                height="240"
                fill={`url(#${sheenId})`}
              />
            </g>
          </svg>
        )}

        <div className="lab-serif-font lab-hero-meta-text flex items-center justify-center gap-4 text-[11px] font-semibold uppercase tracking-[0.22em] tabular-nums sm:gap-5 sm:text-[13px]">
          <span>{dateRangeDisplay}</span>
          <span className="relative flex h-[22px] items-center justify-center">
            <span aria-hidden="true" className="lab-hero-divider h-full w-[1px]" />
            <span
              aria-hidden="true"
              className="lab-hero-divider absolute h-1.5 w-1.5 rotate-45"
            />
          </span>
          <span>{editionMeta}</span>
        </div>

        <div className="lab-serif-font flex max-w-[600px] flex-col items-center gap-0.5 sm:gap-1">
          <p className="lab-hero-meta-text text-[9px] font-medium uppercase tracking-[0.16em] sm:text-[12px] sm:tracking-[0.22em]">
            {disciplineLine}
          </p>
          <p className="lab-hero-motto text-[9px] font-semibold uppercase tracking-[0.24em] sm:text-[12px] sm:tracking-[0.28em]">
            {mottoLine}
          </p>
        </div>

        <div className="lab-countdown-strip mt-0.5 w-full max-w-[460px] px-2.5 py-1.5 sm:mt-1 sm:px-4 sm:py-2.5">
          <Countdown
            targetIso={startDateIso}
            heading={countdownCopy.heading}
            liveMessage={countdownCopy.liveMessage}
            tbaNote={countdownCopy.tbaNote}
            labels={countdownCopy.labels}
          />
        </div>

        <div className="pt-0.5">
          <button
            type="button"
            onClick={onExplore}
            className="lab-gold-cta inline-flex min-h-11 max-w-full items-center gap-2 whitespace-normal px-6 py-2 text-center font-mono text-[12px] font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-90 sm:text-[13px]"
          >
            <span>{ctaLabel}</span>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="square" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
