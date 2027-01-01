"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { Countdown } from "@/components/Countdown";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { eventsContent, type EventItem } from "@/content/events";
import { siteContent } from "@/content/site";
import { sponsorsContent } from "@/content/sponsors";
import { teamContent } from "@/content/team";
import {
  clearClientAuthMeCache,
  fetchClientAuthMe,
  subscribeClientAuthChange,
} from "@/lib/auth-me-client";
import { setActiveShape, setHoverShape } from "@/lib/particle-store";
import {
  getNavSceneByPanel,
  parsePanelParam,
  type NavSceneItem,
  type PanelId,
  type SceneId,
} from "@/lib/scenes";
import { createClient } from "@/lib/supabase/client";
import { BootLine } from "./BootLine";
import { ForgeCursor } from "./ForgeCursor";
import { ForgeLoader } from "./ForgeLoader";
import { ForgeSections } from "./ForgeSections";

import { LeftNav, StageMenuButton } from "./LeftNav";
import { PanelShell, type LivePanelSectionsProp } from "./PanelShell";
import { SocialRail } from "./SocialRail";
import { SpeedLinesBurst } from "./SpeedLinesBurst";

const ForgeScene = dynamic(() => import("./ForgeScene"), {
  ssr: false,
});

const INTRO_STORAGE_KEY = "metallum_intro_seen";
const FORCE_3D_STORAGE_KEY = "metallum_force_3d";

interface NavigatorConnectionInfo {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NavigatorConnectionInfo;
}

function getConstrainedNetwork(nav: NavigatorWithConnection): boolean {
  const conn = nav.connection;
  if (!conn) return false;
  return Boolean(
    conn.saveData ||
      conn.effectiveType === "slow-2g" ||
      conn.effectiveType === "2g"
  );
}

const SUMMARIES: Record<SceneId, string> = {
  home: siteContent.shortIntro,
  about: siteContent.about.intro,
  events: eventsContent.intro,
  sponsors: sponsorsContent.intro,
  team: teamContent.intro,
  accommodation: siteContent.accommodation.intro,
};

// Fixed Metallum 8.0 dark palette. Theme switching has been removed.
const METALLUM_THEME = {
  "--color-bg": "#08090B",
  "--color-surface": "#111418",
  "--color-surface-glass": "rgba(17, 20, 24, 0.72)",
  "--color-border": "rgba(192, 197, 204, 0.22)",
  "--color-muted": "#9BA2AD",
  "--color-text": "#FFFFFF",
  "--color-accent": "#5B7FEA",
  "--color-accent-text": "#FFFFFF",
  "--color-specular": "rgba(192, 197, 204, 0.18)",
} as CSSProperties;

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function parsePanelFromLocation(): PanelId | null {
  const params = new URLSearchParams(window.location.search);
  const values = params.getAll("panel");
  if (values.length !== 1) return null;
  return parsePanelParam(values[0]);
}

export interface StageUserSummary {
  isSignedIn: boolean;
  displayLabel?: string;
}

export function HomeExperience({
  initialPanel = null,
  supabaseConfigured = false,
  user = { isSignedIn: false },
  events = eventsContent.items,
  siteSections,
}: {
  initialPanel?: PanelId | null;
  supabaseConfigured?: boolean;
  user?: StageUserSummary;
  events?: EventItem[];
  siteSections?: LivePanelSectionsProp;
}) {
  const summaries: Record<SceneId, string> = {
    ...SUMMARIES,
    sponsors: siteSections?.sponsors?.intro ?? SUMMARIES.sponsors,
    team: siteSections?.team?.intro ?? SUMMARIES.team,
    accommodation: siteSections?.accommodation?.intro ?? SUMMARIES.accommodation,
  };
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [stageUser, setStageUser] = useState<StageUserSummary>(user);
  const [authBannerMode, setAuthBannerMode] = useState<
    "authError" | "authRequired" | null
  >(null);
  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [constrainedNetwork, setConstrainedNetwork] = useState(false);
  const [force3d, setForce3d] = useState(false);
  const [canvasError, setCanvasError] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [debugParticles, setDebugParticles] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId | null>(initialPanel);
  const [burstId, setBurstId] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const baseTitleRef = useRef<string | null>(null);

  useEffect(() => {
    const initialScene = getNavSceneByPanel(initialPanel);
    setActiveShape(initialScene.shape);

    let introTimer: number | null = null;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as NavigatorWithConnection;

    const rafId = window.requestAnimationFrame(() => {
      const isConstrained = getConstrainedNetwork(nav);
      const isReduced = motionQuery.matches;
      const hasWebgl = isWebGLSupported();

      let savedForce3d = false;
      try {
        savedForce3d =
          window.sessionStorage.getItem(FORCE_3D_STORAGE_KEY) === "1";
      } catch {
        savedForce3d = false;
      }

      const urlPanel = initialPanel ?? parsePanelFromLocation();
      const searchParams = new URLSearchParams(window.location.search);
      const authError = searchParams.get("authError");
      const authParam = searchParams.get("auth");

      const canRunCanvas =
        hasWebgl && ((!isReduced && !isConstrained) || savedForce3d);

      let shouldRunIntro = false;
      if (canRunCanvas && !isReduced && urlPanel === null) {
        try {
          if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== "1") {
            window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
            shouldRunIntro = true;
          }
        } catch {
          shouldRunIntro = false;
        }
      }

      if (urlPanel !== null && urlPanel !== initialPanel) {
        setActivePanel(urlPanel);
        setActiveShape(getNavSceneByPanel(urlPanel).shape);
      }

      setAuthBannerMode(
        authError === "1"
          ? "authError"
          : authParam === "required"
            ? "authRequired"
            : null
      );
      setWebglSupported(hasWebgl);
      setConstrainedNetwork(isConstrained);
      setReducedMotion(isReduced);
      setForce3d(savedForce3d);
      setIntroActive(shouldRunIntro);
      setDebugParticles(
        process.env.NODE_ENV === "development" &&
          new URLSearchParams(window.location.search).get("debug") ===
            "particles"
      );
      setMounted(true);

      if (shouldRunIntro) {
        introTimer = window.setTimeout(() => {
          setIntroActive(false);
        }, 1550);
      }
    });

    function handleMotionChange(event: MediaQueryListEvent) {
      setReducedMotion(event.matches);
    }

    function handleConnectionChange() {
      setConstrainedNetwork(
        getConstrainedNetwork(navigator as NavigatorWithConnection)
      );
    }

    function handlePopState() {
      const nextPanel = parsePanelFromLocation();
      const searchParams = new URLSearchParams(window.location.search);
      const authError = searchParams.get("authError");
      const authParam = searchParams.get("auth");

      setAuthBannerMode(
        authError === "1"
          ? "authError"
          : authParam === "required"
            ? "authRequired"
            : null
      );
      setActivePanel(nextPanel);
      setHoverShape(null);
      setActiveShape(getNavSceneByPanel(nextPanel).shape);
    }

    motionQuery.addEventListener("change", handleMotionChange);
    nav.connection?.addEventListener?.("change", handleConnectionChange);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (introTimer !== null) {
        window.clearTimeout(introTimer);
      }
      motionQuery.removeEventListener("change", handleMotionChange);
      nav.connection?.removeEventListener?.("change", handleConnectionChange);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [initialPanel]);

  useEffect(() => {
    if (!supabaseConfigured) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    void fetchClientAuthMe(controller.signal).then((me) => {
      if (!active || controller.signal.aborted) {
        return;
      }
      setStageUser({
        isSignedIn: me.signedIn,
        displayLabel: me.displayLabel ?? undefined,
      });
    });

    const unsubscribe = subscribeClientAuthChange(() => {
      void fetchClientAuthMe().then((me) => {
        if (!active) {
          return;
        }
        setStageUser({
          isSignedIn: me.signedIn,
          displayLabel: me.displayLabel ?? undefined,
        });
      });
    });

    return () => {
      active = false;
      controller.abort();
      unsubscribe();
    };
  }, [supabaseConfigured]);

  useEffect(() => {
    if (baseTitleRef.current === null) {
      baseTitleRef.current = document.title;
    }

    if (activePanel) {
      const item = getNavSceneByPanel(activePanel);
      document.title = `${item.label} | ${siteContent.edition}`;
    } else if (baseTitleRef.current) {
      document.title = baseTitleRef.current;
    }
  }, [activePanel]);

  const sectionsRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (sectionsRef.current) sectionsRef.current.inert = activePanel !== null;
  }, [activePanel]);

  const handleSelect = useCallback(
    (item: NavSceneItem) => {
      const nextPanel = item.panel;
      if (nextPanel !== null && nextPanel !== activePanel) {
        setBurstId((prev) => prev + 1);
      }
      setActivePanel(nextPanel);
      setHoverShape(null);
      setActiveShape(item.shape);
      if (!nextPanel) {
        window.requestAnimationFrame(() => window.scrollTo({ top: 0 }));
      }

      const url = new URL(window.location.href);
      if (nextPanel) {
        url.searchParams.set("panel", nextPanel);
      } else {
        url.searchParams.delete("panel");
      }
      window.history.pushState(
        { panel: nextPanel },
        "",
        `${url.pathname}${url.search}`
      );
    },
    [activePanel]
  );

  const handleClosePanel = useCallback(() => {
    setActivePanel(null);
    setHoverShape(null);
    setActiveShape("wordmark");

    const url = new URL(window.location.href);
    url.searchParams.delete("panel");
    window.history.pushState({ panel: null }, "", `${url.pathname}${url.search}`);

    window.requestAnimationFrame(() => {
      mobileTriggerRef.current?.focus();
    });
  }, []);

  const handleCanvasError = useCallback(() => {
    setCanvasError(true);
    setIntroActive(false);
  }, []);

  const handleToggle3d = useCallback(() => {
    const next = !force3d;
    setForce3d(next);
    if (next) {
      setIntroActive(false);
    }
    try {
      if (next) {
        window.sessionStorage.setItem(FORCE_3D_STORAGE_KEY, "1");
      } else {
        window.sessionStorage.removeItem(FORCE_3D_STORAGE_KEY);
      }
    } catch {
      return;
    }
  }, [force3d]);

  const activeItem = activePanel ? getNavSceneByPanel(activePanel) : null;

  const handleStageSignOut = useCallback(async () => {
    if (!supabaseConfigured || signingOut) return;
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      clearClientAuthMeCache();
      setStageUser({ isSignedIn: false });
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }, [supabaseConfigured, signingOut, router]);

  const canRender3d =
    mounted &&
    webglSupported &&
    !canvasError &&
    ((!reducedMotion && !constrainedNetwork) || force3d);
  const showFallbackImage = mounted && !canRender3d;
  const canOffer3dToggle =
    mounted &&
    webglSupported &&
    !canvasError &&
    (reducedMotion || constrainedNetwork || force3d);
  const fallbackReason = !webglSupported
    ? "no-webgl"
    : canvasError
      ? "webgl-error"
      : constrainedNetwork && !force3d
        ? "save-data"
        : reducedMotion && !force3d
          ? "reduced-motion"
          : "none";
  const debugShape = activeItem ? activeItem.shape : "wordmark";

  const showAuthErrorBanner = authBannerMode === "authError";
  const showAuthRequiredBanner =
    authBannerMode === "authRequired" && !stageUser.isSignedIn;

  return (
    <div className="space-y-4" style={METALLUM_THEME}>
      {showAuthErrorBanner ? (
        <div className="relative z-30 mx-auto w-full max-w-[780px] px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <AuthErrorBanner
            message={siteContent.auth.callbackError}
            retryLabel={siteContent.auth.retryLabel}
            hint={siteContent.auth.inAppBrowserHint}
            isConfigured={supabaseConfigured}
          />
        </div>
      ) : showAuthRequiredBanner ? (
        <div className="relative z-30 mx-auto w-full max-w-[780px] px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <AuthErrorBanner
            message={siteContent.auth.signInRequired}
            retryLabel={siteContent.labels.signIn}
            hint={siteContent.auth.inAppBrowserHint}
            isConfigured={supabaseConfigured}
          />
        </div>
      ) : null}

      <div className="relative flex min-h-[100dvh] w-full flex-col justify-between pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div
        aria-hidden="true"
        className="forge-stage-backdrop pointer-events-none fixed inset-0 z-0"
      />
      <div aria-hidden="true" className="metallum-atmosphere !hidden pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <div className="metallum-grid" />
        <div className="metallum-glow metallum-glow-one" />
        <div className="metallum-glow metallum-glow-two" />
        <div className="metallum-orbit metallum-orbit-one"><span /></div>
        <div className="metallum-orbit metallum-orbit-two"><span /></div>
        <div className="metallum-scanline" />
      </div>
      <style jsx global>{`
        .metallum-atmosphere { perspective: 1000px; }
        .metallum-grid {
          position: absolute; inset: 18% -15% -45%;
          opacity: .16;
          background-image: linear-gradient(rgba(65,105,225,.22) 1px, transparent 1px),
            linear-gradient(90deg, rgba(65,105,225,.22) 1px, transparent 1px);
          background-size: 58px 58px;
          transform: rotateX(66deg) scale(1.35);
          transform-origin: center top;
          mask-image: linear-gradient(to bottom, transparent, #000 18%, #000 72%, transparent);
          animation: metallum-grid-drift 22s linear infinite;
        }
        .metallum-glow {
          position: absolute; width: min(48vw, 680px); aspect-ratio: 1;
          border-radius: 50%; filter: blur(90px); opacity: .13;
          background: #4169E1; animation: metallum-glow-pulse 9s ease-in-out infinite alternate;
        }
        .metallum-glow-one { top: 4%; left: 18%; }
        .metallum-glow-two { right: -18%; bottom: -28%; background: #477dff; opacity: .09; animation-delay: -4s; }
        .metallum-orbit {
          position: absolute; width: min(64vw, 780px); aspect-ratio: 1;
          border: 1px solid rgba(255,255,255,.07); border-radius: 50%;
          left: 50%; top: 48%; transform: translate(-50%,-50%) rotateX(68deg) rotateZ(-18deg);
          box-shadow: 0 0 45px rgba(65,105,225,.035), inset 0 0 45px rgba(65,105,225,.025);
          animation: metallum-orbit-spin 38s linear infinite;
        }
        .metallum-orbit-two { width: min(82vw, 1020px); transform: translate(-50%,-50%) rotateX(68deg) rotateZ(32deg); animation-duration: 56s; animation-direction: reverse; }
        .metallum-orbit span {
          position: absolute; width: 7px; height: 7px; border-radius: 50%;
          top: 10%; left: 18%; background: #8ea6ff;
          box-shadow: 0 0 16px 4px rgba(65,105,225,.55);
        }
        .metallum-scanline {
          position: absolute; inset: 0; opacity: .12;
          background: repeating-linear-gradient(to bottom, transparent 0, transparent 3px, rgba(255,255,255,.12) 4px);
          animation: metallum-scan 12s linear infinite;
        }
        @keyframes metallum-grid-drift { from { background-position: 0 0; } to { background-position: 0 116px; } }
        @keyframes metallum-glow-pulse { from { transform: scale(.88); opacity: .08; } to { transform: scale(1.12); opacity: .18; } }
        @keyframes metallum-orbit-spin { from { rotate: 0deg; } to { rotate: 360deg; } }
        @keyframes metallum-scan { from { transform: translateY(-8%); } to { transform: translateY(8%); } }
        @media (prefers-reduced-motion: reduce) {
          .metallum-grid, .metallum-glow, .metallum-orbit, .metallum-scanline { animation: none !important; }
        }
        @media (max-width: 640px) {
          .metallum-grid { background-size: 38px 38px; opacity: .11; }
          .metallum-orbit { opacity: .55; }
          .metallum-glow { filter: blur(65px); }
        }
      `}</style>
      {showFallbackImage ? (
        <div
          className="pointer-events-none fixed inset-0 z-0"
        >
          <div
            className="relative flex h-full w-full items-start justify-center pt-16 transition-transform duration-300 motion-reduce:transform-none sm:pt-20 lg:items-center lg:pt-0"
          >
            <div className="relative h-[22vh] max-h-[160px] w-full max-w-[1100px] sm:h-[34vh] sm:max-h-[260px] lg:h-[52vh] lg:max-h-none lg:-translate-y-16">
              <Image
                src={siteContent.stage.fallbackImage}
                alt={siteContent.stage.fallbackAlt}
                fill
                priority
                sizes="(max-width: 1100px) 100vw, 1100px"
                className="object-contain opacity-90"
              />
            </div>
          </div>
        </div>
      ) : canRender3d ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
        >
          <ForgeScene onError={handleCanvasError} />
        </div>
      ) : null}


      <ForgeCursor />
      <ForgeLoader />
      <SpeedLinesBurst burstId={burstId} />

      {process.env.NODE_ENV === "development" &&
      debugParticles &&
      showFallbackImage ? (
        <div className="pointer-events-none fixed bottom-2 right-3 z-40 font-mono text-[11px] text-[var(--color-muted)]">
          0 FPS · 0 PTS · SHAPE: {debugShape} · FALLBACK: {fallbackReason}
        </div>
      ) : null}

      <div className="fixed left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-40 sm:left-6">
        <StageMenuButton
          buttonRef={mobileTriggerRef}
          onClick={() => setMobileMenuOpen(true)}
          expanded={mobileMenuOpen}
        />
      </div>

      <section
        aria-label={siteContent.stage.hiddenHeading}
        className="hud-stage-content relative z-20 flex w-full flex-1 flex-col items-center lg:items-start justify-start gap-3 px-4 py-4 pt-16 text-center sm:gap-4 sm:pt-20 md:px-16 lg:px-24"
      >
        <h1 className="sr-only">{siteContent.stage.hiddenHeading}</h1>

        <div
          className={
            activePanel === null
              ? "flex w-full min-w-0 max-w-[480px] flex-col items-center lg:items-start lg:text-left gap-3.5 opacity-100 transition-opacity duration-200 sm:gap-4"
              : "pointer-events-none flex w-full min-w-0 max-w-[480px] flex-col items-center lg:items-start lg:text-left gap-3.5 opacity-0 transition-opacity duration-200 sm:gap-4"
          }
        >
          <BootLine text={siteContent.stage.bootLine} active={introActive} />

          <div className="inline-flex max-w-full items-center gap-2 border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 shadow-[inset_0_1px_0_var(--color-specular)] lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 bg-[var(--color-accent)]"
            />
            <p className="hud-wrap-anywhere font-mono text-[clamp(0.68rem,2.7vw,0.8rem)] uppercase tracking-wider text-[var(--color-muted)]">
              {siteContent.edition} · {siteContent.dateRangeDisplay} ·{" "}
              {siteContent.venue}
            </p>
          </div>

          <h2 className="max-w-[12ch] font-display text-[clamp(2.6rem,6.5vw,5rem)] font-bold leading-[0.95] text-[var(--color-text)]">
            Forging the future of <span className="text-[var(--color-accent)]">every material</span>
          </h2>
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-[var(--color-muted)]">
            Metallum 8.0, the annual technical festival of Metallurgy and
            Materials Engineering, IIEST Shibpur, 2027.
          </p>

          <Countdown
            targetIso={siteContent.startDateIso}
            heading={siteContent.waiting.countdownHeading}
            liveMessage={siteContent.waiting.liveMessage}
            tbaNote={siteContent.waiting.tbaCountdownNote}
            labels={{
              days: siteContent.waiting.days,
              hours: siteContent.waiting.hours,
              minutes: siteContent.waiting.minutes,
              seconds: siteContent.waiting.seconds,
            }}
          />

          {!supabaseConfigured ? (
            <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text)] sm:text-[13px]">
              {siteContent.stage.registrationPending}
            </p>
          ) : null}
        </div>
      </section>

      <div className="relative z-20 flex w-full flex-col items-center gap-2.5 px-4 pb-2 md:px-16 lg:px-24">
        <p className="hud-wrap-anywhere inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 text-center font-mono text-[11px] text-[var(--color-muted)] sm:text-[12px]">
          <span>{siteContent.stage.scrollHint}</span>
          <span aria-hidden="true">↓</span>
        </p>
      </div>

      <LeftNav
        activePanel={activePanel}
        onSelect={handleSelect}
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        triggerRef={mobileTriggerRef}
      >
        {supabaseConfigured ? (
          <div className="flex flex-wrap items-center gap-3">
            {stageUser.isSignedIn ? (
              <>
                {stageUser.displayLabel ? (
                  <p className="hud-wrap-anywhere w-full font-mono text-[12px] text-[var(--color-muted)]">{stageUser.displayLabel}</p>
                ) : null}
                <Link href="/profile" className="min-h-11 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-glass)] px-5 inline-flex items-center justify-center font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)]">{siteContent.stage.myProfileLabel}</Link>
                <button type="button" onClick={handleStageSignOut} disabled={signingOut} className="min-h-11 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-glass)] px-5 inline-flex items-center justify-center font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-60">
                  {siteContent.stage.signOutStageLabel}
                </button>
              </>
            ) : (
              <GoogleSignInButton label={siteContent.stage.signInStageLabel} nextPath="/profile" variant="stage" />
            )}
          </div>
        ) : null}
        {canOffer3dToggle ? (
          <button type="button" aria-pressed={force3d} aria-label={siteContent.stage.toggle3dAriaLabel} onClick={handleToggle3d} className="min-h-11 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-glass)] px-5 inline-flex items-center justify-center font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)] hover:border-[var(--color-accent)]">
            {force3d ? siteContent.stage.toggle3dOnLabel : siteContent.stage.toggle3dOffLabel}
          </button>
        ) : null}
        <div className="[&_nav]:!static [&_nav]:!translate-y-0 [&_nav]:!justify-start [&_ul]:!flex-row [&_ul]:flex-wrap">
          <SocialRail />
        </div>
      </LeftNav>

      <PanelShell
        activePanel={activePanel}
        item={activeItem}
        summary={activeItem ? summaries[activeItem.id] : ""}
        events={events}
        siteSections={siteSections}
        onClose={handleClosePanel}
      />
      </div>

      <div ref={sectionsRef} className={activePanel ? "pointer-events-none opacity-0" : undefined}>
        <ForgeSections events={events} siteSections={siteSections} />
      </div>
    </div>
  );
}
