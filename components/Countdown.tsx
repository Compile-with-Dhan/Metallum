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

const COMPACT_LABELS: Record<keyof TimeParts, string> = {
  days: "DAYS",
  hours: "HRS",
  minutes: "MIN",
  seconds: "SEC",
};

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

function CountdownBoxes({
  units,
}: {
  units: Array<{
    key: keyof TimeParts;
    label: string;
    value: string;
    primary: boolean;
  }>;
}) {
  return (
    <div
      aria-hidden="true"
      className="mx-auto grid w-full max-w-[310px] grid-cols-4 gap-1.5 sm:max-w-[460px] sm:gap-3"
    >
      {units.map((unit) => (
        <div
          key={unit.key}
          className={
            unit.primary
              ? "hud-card-clip forge-surface-elevated min-w-0 bg-[var(--color-accent)] p-[1px]"
              : "hud-card-clip forge-surface-elevated min-w-0 bg-[var(--color-border)] p-[1px]"
          }
        >
          <div className="hud-card-clip relative bg-[var(--color-surface)] px-1.5 py-2 text-center shadow-[inset_0_1px_0_var(--color-specular)] sm:px-4 sm:py-3 lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md">
            {unit.primary ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--color-accent)]"
              />
            ) : null}
            <p className="font-mono text-[clamp(1.2rem,5.8vw,2.5rem)] font-semibold leading-none tabular-nums text-[var(--color-text)]">
              {unit.value}
            </p>
            <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)] sm:mt-2 sm:text-xs">
              <span className="sm:hidden">{COMPACT_LABELS[unit.key]}</span>
              <span className="hidden sm:inline">{unit.label}</span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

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
        <div className="w-full max-w-[460px] space-y-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] sm:text-[12px]">
            {heading}
          </p>
          <div className="hud-btn-clip inline-flex bg-[var(--color-accent)] p-[1px]">
            <p className="hud-btn-clip bg-[var(--color-surface)] px-5 py-2.5 font-mono text-[15px] font-semibold tracking-wider text-[var(--color-accent)] sm:text-[16px]">
              {liveMessage}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full max-w-[460px] space-y-2.5 sm:space-y-3">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] sm:text-[12px]">
          {heading}
        </p>
        {srSummary ? (
          <p className="sr-only" aria-live="polite">
            {srSummary}
          </p>
        ) : null}
        <CountdownBoxes
          units={[
            { key: "days", label: labels.days, value: parts.days, primary: true },
            {
              key: "hours",
              label: labels.hours,
              value: parts.hours,
              primary: false,
            },
            {
              key: "minutes",
              label: labels.minutes,
              value: parts.minutes,
              primary: false,
            },
            {
              key: "seconds",
              label: labels.seconds,
              value: parts.seconds,
              primary: false,
            },
          ]}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[460px] space-y-2.5 sm:space-y-3">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] sm:text-[12px]">
        {heading}
      </p>
      <CountdownBoxes
        units={[
          {
            key: "days",
            label: labels.days,
            value: PLACEHOLDER_PARTS.days,
            primary: true,
          },
          {
            key: "hours",
            label: labels.hours,
            value: PLACEHOLDER_PARTS.hours,
            primary: false,
          },
          {
            key: "minutes",
            label: labels.minutes,
            value: PLACEHOLDER_PARTS.minutes,
            primary: false,
          },
          {
            key: "seconds",
            label: labels.seconds,
            value: PLACEHOLDER_PARTS.seconds,
            primary: false,
          },
        ]}
      />
      {!hasValidTarget ? (
        <p className="text-[14px] text-[var(--color-muted)]">{tbaNote}</p>
      ) : null}
    </div>
  );
}
