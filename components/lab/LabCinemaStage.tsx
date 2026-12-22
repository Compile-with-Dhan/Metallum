"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import Image from "next/image";
import { LabProceduralRotunda } from "./LabProceduralRotunda";

interface LabCinemaStageProps {
  scene1VideoUrl: string;
  scene1PosterUrl: string;
  scene1Alt: string;
  scene2VideoUrl: string;
  scene2PosterUrl: string;
  scene2Alt: string;
  heroPosterUrl: string;
  fallbackPosterUrl: string;
  videoEnabled: boolean;
  useStaticFallback: boolean;
  inScene2: boolean;
  isScene2Active: boolean;
  preloadScene2Trigger: boolean;
  rotundaVisible: boolean;
  isPastStage: boolean;
  isLight: boolean;
  progressRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
}

export function LabCinemaStage({
  scene1VideoUrl,
  scene1PosterUrl,
  scene1Alt,
  scene2VideoUrl,
  scene2PosterUrl,
  scene2Alt,
  heroPosterUrl,
  fallbackPosterUrl,
  videoEnabled,
  useStaticFallback,
  isScene2Active,
  preloadScene2Trigger,
  rotundaVisible,
  isPastStage,
  isLight,
  progressRef,
  pointerRef,
}: LabCinemaStageProps) {
  const scene1VideoRef = useRef<HTMLVideoElement | null>(null);
  const scene2VideoRef = useRef<HTMLVideoElement | null>(null);

  const [scene1Ready, setScene1Ready] = useState(false);
  const [scene1VideoFailed, setScene1VideoFailed] = useState(false);
  const [scene1PosterSrc, setScene1PosterSrc] = useState(scene1PosterUrl);
  const [scene1PosterFailed, setScene1PosterFailed] = useState(false);

  const [shouldLoadScene2, setShouldLoadScene2] = useState(false);
  const [scene2VideoReady, setScene2VideoReady] = useState(false);
  const [scene2VideoFailed, setScene2VideoFailed] = useState(false);
  const [scene2PosterFailed, setScene2PosterFailed] = useState(false);

  const canPlayVideos = videoEnabled && !useStaticFallback && !isPastStage;
  const shouldRenderScene1Video =
    videoEnabled && !useStaticFallback && !scene1VideoFailed;
  const shouldRenderScene2Video =
    shouldLoadScene2 && videoEnabled && !useStaticFallback && !scene2VideoFailed;

  useEffect(() => {
    if (shouldLoadScene2) return;

    if (preloadScene2Trigger) {
      const rafId = window.requestAnimationFrame(() => {
        setShouldLoadScene2(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    if (scene1Ready) {
      const timerId = window.setTimeout(() => {
        setShouldLoadScene2(true);
      }, 400);
      return () => window.clearTimeout(timerId);
    }
  }, [shouldLoadScene2, preloadScene2Trigger, scene1Ready]);

  useEffect(() => {
    const video = scene1VideoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    function syncPlayback() {
      if (!video) return;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      if (
        !shouldRenderScene1Video ||
        !canPlayVideos ||
        document.hidden ||
        isScene2Active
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
  }, [shouldRenderScene1Video, canPlayVideos, isScene2Active]);

  useEffect(() => {
    const video = scene2VideoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    function syncPlayback() {
      if (!video) return;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      if (
        !shouldRenderScene2Video ||
        !canPlayVideos ||
        document.hidden ||
        !isScene2Active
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
  }, [shouldRenderScene2Video, canPlayVideos, isScene2Active]);

  function handleScene1PosterError() {
    if (scene1PosterSrc === scene1PosterUrl) {
      setScene1PosterSrc(heroPosterUrl);
    } else if (scene1PosterSrc === heroPosterUrl) {
      setScene1PosterSrc(fallbackPosterUrl);
    } else {
      setScene1PosterFailed(true);
    }
  }

  const hasRealScene2Visual =
    scene2VideoReady || (!scene2PosterFailed && shouldLoadScene2);
  const scene1PosterAmbient = !shouldRenderScene1Video || !scene1Ready;
  const scene2PosterAmbient = !shouldRenderScene2Video || !scene2VideoReady;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--color-bg)]"
    >
      <div
        style={{
          opacity: "var(--lab-s1-op, 1)",
          transform: `translate3d(var(--lab-px, 0px), calc(var(--lab-s1-y, 0%) + var(--lab-py, 0px)), 0) scale(var(--lab-s1-scale, 1))`,
        }}
        className="absolute inset-0 will-change-transform"
      >
        {!scene1PosterFailed ? (
          <Image
            src={scene1PosterSrc}
            alt={scene1Alt}
            fill
            priority
            sizes="100vw"
            onError={handleScene1PosterError}
            className={
              scene1PosterAmbient
                ? "lab-poster-ambient object-cover"
                : "object-cover"
            }
          />
        ) : (
          <div className="h-full w-full bg-[var(--color-surface)]" />
        )}

        {shouldRenderScene1Video ? (
          <video
            ref={scene1VideoRef}
            src={scene1VideoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlayThrough={() => setScene1Ready(true)}
            onLoadedData={() => setScene1Ready(true)}
            onError={() => setScene1VideoFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        <div className="absolute inset-0 bg-[var(--color-bg)]/35" />
        <div
          style={{ opacity: "var(--lab-v-veil, 0.25)" }}
          className="absolute inset-0 bg-[var(--color-bg)]"
        />
        <div className="absolute inset-x-0 top-0 h-24 bg-[var(--color-bg)]/70" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-[var(--color-bg)]/75" />
      </div>

      <div
        style={{
          opacity: "var(--lab-s2-op, 0)",
        }}
        className="absolute inset-0"
      >
        {shouldLoadScene2 ? (
          <div
            style={{
              transform: `translate3d(var(--lab-px, 0px), calc(var(--lab-s2-y, 0%) + var(--lab-py, 0px)), 0) scale(var(--lab-s2-scale, 1.06))`,
            }}
            className="absolute inset-0 will-change-transform"
          >
            {!scene2PosterFailed ? (
              <Image
                src={scene2PosterUrl}
                alt={scene2Alt}
                fill
                sizes="100vw"
                loading="lazy"
                onError={() => setScene2PosterFailed(true)}
                className={
                  scene2PosterAmbient
                    ? "lab-poster-ambient object-cover"
                    : "object-cover"
                }
              />
            ) : null}

            {shouldRenderScene2Video ? (
              <video
                ref={scene2VideoRef}
                src={scene2VideoUrl}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onLoadedData={() => setScene2VideoReady(true)}
                onError={() => setScene2VideoFailed(true)}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : null}

            <div className="absolute inset-0 bg-[var(--color-bg)]/20" />
            <div className="absolute inset-x-0 top-0 h-24 bg-[var(--color-bg)]/60" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-[var(--color-bg)]/65" />
          </div>
        ) : null}

        {!hasRealScene2Visual && rotundaVisible ? (
          <div className="absolute inset-0">
            <LabProceduralRotunda
              progressRef={progressRef}
              pointerRef={pointerRef}
              visible={rotundaVisible}
              isLight={isLight}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
