"use client";

import { useSyncExternalStore } from "react";

interface CountdownProps {
  targetIso: string;
  heading: string;
  liveMessage: string;
  tbaNote: string;
  labels: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
}

interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function formatUnit(value: number): string {
  return String(value).padStart(2, "0");
}

function getRemainingParts(targetMs: number, nowSec: number): TimeParts | null {
  const diff = targetMs - nowSec * 1000;
  if (diff <= 0) {
    return null;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: formatUnit(days),
    hours: formatUnit(hours),
    minutes: formatUnit(minutes),
    seconds: formatUnit(seconds),
  };
}

function subscribeToSeconds(onStoreChange: () => void): () => void {
  const intervalId = window.setInterval(onStoreChange, 1000);
  return () => window.clearInterval(intervalId);
}

function getClientSecond(): number {
  return Math.floor(Date.now() / 1000);
}

function getServerSecond(): null {
  return null;
}

const subscribeNoop = () => () => {};
let cachedMountSec: number | null = null;

function getClientMountSecond(): number {
  if (cachedMountSec === null) {
    cachedMountSec = Math.floor(Date.now() / 1000);
  }
  return cachedMountSec;
}

const PLACEHOLDER_PARTS: TimeParts = {
  days: "--",
  hours: "--",
  minutes: "--",
  seconds: "--",
};

export function Countdown({
  targetIso,
  heading,
  liveMessage,
  tbaNote,
  labels,
}: CountdownProps) {
  const parsedTarget = targetIso ? Date.parse(targetIso) : Number.NaN;
  const hasValidTarget = Number.isFinite(parsedTarget);
  const nowSec = useSyncExternalStore(
    subscribeToSeconds,
    getClientSecond,
    getServerSecond
  );
  const mountSec = useSyncExternalStore(
    subscribeNoop,
    getClientMountSecond,
    getServerSecond
  );

  const srParts =
    mountSec !== null && hasValidTarget
      ? getRemainingParts(parsedTarget, mountSec)
      : null;

  const srSummary =
    mountSec === null || !hasValidTarget
      ? null
      : srParts === null
        ? `${heading}: ${liveMessage}`
        : `${heading}: ${srParts.days} ${labels.days}, ${srParts.hours} ${labels.hours}, ${srParts.minutes} ${labels.minutes}, ${srParts.seconds} ${labels.seconds}`;

  if (nowSec !== null && hasValidTarget) {
    const parts = getRemainingParts(parsedTarget, nowSec);
    if (parts === null) {
      return (
        <div className="w-full max-w-[440px] space-y-3">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
            {heading}
          </p>
          <div className="hud-btn-clip inline-flex bg-[var(--color-accent)] p-[1px]">
            <p className="hud-btn-clip bg-[var(--color-surface)] px-5 py-2.5 font-mono text-[16px] font-semibold tracking-wider text-[var(--color-accent)]">
              {liveMessage}
            </p>
          </div>
        </div>
      );
    }

    const units = [
      { label: labels.days, value: parts.days, primary: true },
      { label: labels.hours, value: parts.hours, primary: false },
      { label: labels.minutes, value: parts.minutes, primary: false },
      { label: labels.seconds, value: parts.seconds, primary: false },
    ];

    return (
      <div className="w-full max-w-[440px] space-y-3">
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          {heading}
        </p>
        {srSummary ? (
          <p className="sr-only" aria-live="polite">
            {srSummary}
          </p>
        ) : null}
        <div
          aria-hidden="true"
          className="grid grid-cols-4 gap-1.5 sm:gap-3"
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className={
                unit.primary
                  ? "hud-card-clip bg-[var(--color-accent)] p-[1px]"
                  : "hud-card-clip bg-[var(--color-border)] p-[1px]"
              }
            >
              <div className="hud-card-clip bg-[var(--color-surface)] px-1.5 py-3 text-center sm:px-3 sm:py-4">
                <p className="font-mono text-[22px] font-semibold leading-none tabular-nums text-[var(--color-text)] sm:text-[32px]">
                  {unit.value}
                </p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)] sm:text-[12px]">
                  {unit.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const placeholderUnits = [
    { label: labels.days, value: PLACEHOLDER_PARTS.days, primary: true },
    { label: labels.hours, value: PLACEHOLDER_PARTS.hours, primary: false },
    { label: labels.minutes, value: PLACEHOLDER_PARTS.minutes, primary: false },
    { label: labels.seconds, value: PLACEHOLDER_PARTS.seconds, primary: false },
  ];

  return (
    <div className="w-full max-w-[440px] space-y-3">
      <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
        {heading}
      </p>
      <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
        {placeholderUnits.map((unit) => (
          <div
            key={unit.label}
            className={
              unit.primary
                ? "hud-card-clip bg-[var(--color-accent)] p-[1px]"
                : "hud-card-clip bg-[var(--color-border)] p-[1px]"
            }
          >
            <div className="hud-card-clip bg-[var(--color-surface)] px-1.5 py-3 text-center sm:px-3 sm:py-4">
              <p className="font-mono text-[22px] font-semibold leading-none tabular-nums text-[var(--color-text)] sm:text-[32px]">
                {unit.value}
              </p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)] sm:text-[12px]">
                {unit.label}
              </p>
            </div>
          </div>
        ))}
      </div>
      {!hasValidTarget ? (
        <p className="text-[14px] text-[var(--color-muted)]">{tbaNote}</p>
      ) : null}
    </div>
  );
}
