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

  if (nowSec !== null && hasValidTarget) {
    const parts = getRemainingParts(parsedTarget, nowSec);
    if (parts === null) {
      return (
        <div className="space-y-2">
          <p className="text-[14px] font-semibold text-[var(--color-text)]">
            {heading}
          </p>
          <p className="inline-block rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[16px] font-semibold text-[var(--color-accent)]">
            {liveMessage}
          </p>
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
      <div className="space-y-3">
        <p className="text-[14px] font-semibold text-[var(--color-text)]">
          {heading}
        </p>
        <div className="grid max-w-[480px] grid-cols-4 gap-3">
          {units.map((unit) => (
            <div
              key={unit.label}
              className={
                unit.primary
                  ? "rounded-[6px] border border-[var(--color-border)] border-t-2 border-t-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-4 text-center transition-colors duration-150 hover:border-[var(--color-text)] sm:px-3"
                  : "rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-4 text-center transition-colors duration-150 hover:border-[var(--color-text)] sm:px-3"
              }
            >
              <p className="text-[24px] font-semibold leading-none tabular-nums text-[var(--color-text)] sm:text-[28px]">
                {unit.value}
              </p>
              <p className="mt-2 text-[14px] text-[var(--color-muted)]">
                {unit.label}
              </p>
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
    <div className="space-y-3">
      <p className="text-[14px] font-semibold text-[var(--color-text)]">
        {heading}
      </p>
      <div className="grid max-w-[480px] grid-cols-4 gap-3">
        {placeholderUnits.map((unit) => (
          <div
            key={unit.label}
            className={
              unit.primary
                ? "rounded-[6px] border border-[var(--color-border)] border-t-2 border-t-[var(--color-accent)] bg-[var(--color-surface)] px-2 py-4 text-center sm:px-3"
                : "rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-4 text-center sm:px-3"
            }
          >
            <p className="text-[24px] font-semibold leading-none tabular-nums text-[var(--color-text)] sm:text-[28px]">
              {unit.value}
            </p>
            <p className="mt-2 text-[14px] text-[var(--color-muted)]">
              {unit.label}
            </p>
          </div>
        ))}
      </div>
      {!hasValidTarget ? (
        <p className="text-[14px] text-[var(--color-muted)]">{tbaNote}</p>
      ) : null}
    </div>
  );
}
