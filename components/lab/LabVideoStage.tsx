"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

interface LabVideoStageProps {
  heroVideoUrl: string;
  heroPosterUrl: string;
  fallbackPosterUrl: string;
  posterAlt: string;
  videoEnabled: boolean;
  useStaticFallback: boolean;
  isPastStage: boolean;
  offsetX: number;
}

export function LabVideoStage({
  heroVideoUrl,
  heroPosterUrl,
  fallbackPosterUrl,
  posterAlt,
  videoEnabled,
  useStaticFallback,
  isPastStage,
  offsetX,
}: LabVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterSrc, setPosterSrc] = useState(heroPosterUrl);
  const [allPostersFailed, setAllPostersFailed] = useState(false);

  const shouldRenderVideo =
    videoEnabled && !useStaticFallback && !videoFailed;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    function syncPlayback() {
      if (!video) return;
      if (
        !shouldRenderVideo ||
        document.hidden ||
        isPastStage
      ) {
        video.pause();
      } else {
        const playAttempt = video.play();
        if (playAttempt && typeof playAttempt.catch === "function") {
          playAttempt.catch(() => undefined);
        }
      }
    }

    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, [shouldRenderVideo, isPastStage]);

  function handlePosterError() {
    if (posterSrc !== fallbackPosterUrl) {
      setPosterSrc(fallbackPosterUrl);
    } else {
      setAllPostersFailed(true);
    }
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--color-bg)]"
    >
      <div
        style={{
          transform: `translate3d(${offsetX}px, var(--lab-v-y, 0%), 0) scale(var(--lab-v-scale, 1))`,
        }}
        className="relative h-full w-full will-change-transform transition-[filter] duration-300"
      >
        {!allPostersFailed ? (
          <Image
            src={posterSrc}
            alt={posterAlt}
            fill
            priority
            sizes="100vw"
            onError={handlePosterError}
            className="object-cover opacity-90"
          />
        ) : (
          <div className="h-full w-full bg-[var(--color-surface)]" />
        )}

        {shouldRenderVideo ? (
          <video
            ref={videoRef}
            src={heroVideoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </div>

      {videoEnabled && !useStaticFallback && !videoFailed ? (
        <>
          <div className="absolute inset-0 bg-[var(--color-bg)]/60" />
          <div
            style={{ opacity: "var(--lab-v-veil, 0.25)" }}
            className="absolute inset-0 bg-[var(--color-bg)]"
          />
          <div className="absolute inset-x-0 top-0 h-28 bg-[var(--color-bg)]/80" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-[var(--color-bg)]/85" />
        </>
      ) : (
        <div className="absolute inset-0 bg-[var(--color-bg)]/55" />
      )}
    </div>
  );
}
