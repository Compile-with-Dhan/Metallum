"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { Countdown } from "@/components/Countdown";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { SunThemeToggle } from "@/components/SunThemeToggle";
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
import { useTheme } from "@/lib/use-theme";
import { BootLine } from "./BootLine";
import { HudFrame } from "./HudFrame";
import { LeftNav, StageMenuButton } from "./LeftNav";
import { PanelShell, type LivePanelSectionsProp } from "./PanelShell";
import { PreviewCard } from "./PreviewCard";
import { SocialRail } from "./SocialRail";
import { SpeedLinesBurst } from "./SpeedLinesBurst";

const ParticleCanvas = dynamic(() => import("../scene/ParticleCanvas"), {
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

function computeDesktopOffsetX(
  panelOpen: boolean,
  viewportWidth: number
): number {
  if (!panelOpen || viewportWidth < 1024) return 0;
  const panelWidth = Math.min(560, viewportWidth - 220);
  const occupiedRightEdge = 220 + panelWidth;
  return occupiedRightEdge / 2;
}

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
    sponsors: siteSections?.sponsors.intro ?? SUMMARIES.sponsors,
    team: siteSections?.team.intro ?? SUMMARIES.team,
    accommodation: siteSections?.accommodation.intro ?? SUMMARIES.accommodation,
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
  const { isLight: isLightTheme, toggleTheme: handleToggleTheme } = useTheme();
  const [canvasError, setCanvasError] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [debugParticles, setDebugParticles] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId | null>(initialPanel);
  const [hoverItem, setHoverItem] = useState<NavSceneItem | null>(null);
  const [hoverTop, setHoverTop] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(1280);
  const [burstId, setBurstId] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkRefs = useRef<Partial<Record<SceneId, HTMLAnchorElement | null>>>(
    {}
  );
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
      setViewportWidth(window.innerWidth);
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

    function handleResize() {
      setViewportWidth(window.innerWidth);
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
      setHoverItem(null);
      setHoverTop(null);
      setHoverShape(null);
      setActiveShape(getNavSceneByPanel(nextPanel).shape);
    }

    motionQuery.addEventListener("change", handleMotionChange);
    nav.connection?.addEventListener?.("change", handleConnectionChange);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (introTimer !== null) {
        window.clearTimeout(introTimer);
      }
      motionQuery.removeEventListener("change", handleMotionChange);
      nav.connection?.removeEventListener?.("change", handleConnectionChange);
      window.removeEventListener("resize", handleResize);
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

  const handleSelect = useCallback(
    (item: NavSceneItem) => {
      const nextPanel = item.panel;
      if (nextPanel !== null && nextPanel !== activePanel) {
        setBurstId((prev) => prev + 1);
      }
      setActivePanel(nextPanel);
      setHoverShape(null);
      setActiveShape(item.shape);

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
    const closingId: SceneId = activePanel ?? "home";
    setActivePanel(null);
    setHoverShape(null);
    setActiveShape("wordmark");

    const url = new URL(window.location.href);
    url.searchParams.delete("panel");
    window.history.pushState({ panel: null }, "", `${url.pathname}${url.search}`);

    window.requestAnimationFrame(() => {
      navLinkRefs.current[closingId]?.focus();
    });
  }, [activePanel]);

  const handleHoverPreview = useCallback(
    (item: NavSceneItem | null, anchorTop: number | null) => {
      setHoverItem(item);
      setHoverTop(anchorTop);

      if (activePanel !== null) {
        return;
      }
      setHoverShape(item ? item.shape : null);
    },
    [activePanel]
  );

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

  const isMobileDimmed = activePanel !== null && viewportWidth < 1024;
  const offsetX = computeDesktopOffsetX(activePanel !== null, viewportWidth);
  const activeItem = activePanel ? getNavSceneByPanel(activePanel) : null;
  const eventsItem = getNavSceneByPanel("events");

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
  const debugShape =
    hoverItem && activePanel === null
      ? hoverItem.shape
      : activeItem
        ? activeItem.shape
        : "wordmark";

  const showAuthErrorBanner = authBannerMode === "authError";
  const showAuthRequiredBanner =
    authBannerMode === "authRequired" && !stageUser.isSignedIn;

  return (
    <div className="space-y-4">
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
      {showFallbackImage ? (
        <div
          className={
            isMobileDimmed
              ? "pointer-events-none fixed inset-0 z-0 opacity-25 transition-opacity duration-300"
              : "pointer-events-none fixed inset-0 z-0 opacity-100 transition-opacity duration-300"
          }
        >
          <div
            style={
              offsetX > 0 ? { transform: `translateX(${offsetX}px)` } : undefined
            }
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
          className={
            isMobileDimmed
              ? "pointer-events-none fixed inset-0 z-0 opacity-25 transition-opacity duration-300"
              : "pointer-events-none fixed inset-0 z-0 opacity-100 transition-opacity duration-300"
          }
        >
          <ParticleCanvas
            offsetX={offsetX}
            showStats={debugParticles}
            intro={introActive}
            onError={handleCanvasError}
          />
        </div>
      ) : null}

      <HudFrame />
      <SpeedLinesBurst burstId={burstId} />

      {process.env.NODE_ENV === "development" &&
      debugParticles &&
      showFallbackImage ? (
        <div className="pointer-events-none fixed bottom-2 right-3 z-40 font-mono text-[11px] text-[var(--color-muted)]">
          0 FPS · 0 PTS · SHAPE: {debugShape} · FALLBACK: {fallbackReason}
        </div>
      ) : null}

      <div className="relative z-20 flex w-full items-center justify-between gap-2 px-5 pt-2 sm:px-6 lg:justify-end lg:px-6 lg:pt-4">
        <StageMenuButton
          buttonRef={mobileTriggerRef}
          onClick={() => setMobileMenuOpen(true)}
          expanded={mobileMenuOpen}
        />
        <SunThemeToggle
          isLight={isLightTheme}
          onToggle={handleToggleTheme}
          lightLabel={siteContent.labels.toggleLightMode}
          darkLabel={siteContent.labels.toggleDarkMode}
        />
      </div>

      <section
        aria-label={siteContent.stage.hiddenHeading}
        className="hud-stage-content relative z-20 flex w-full flex-1 flex-col items-center justify-center gap-3 px-4 py-4 pt-[clamp(6.5rem,24svh,11rem)] text-center sm:gap-4 sm:pt-[clamp(7.5rem,22svh,11rem)] md:px-16 lg:pl-[240px] lg:pr-20 lg:pt-[clamp(5.5rem,18vh,10rem)]"
      >
        <h1 className="sr-only">{siteContent.stage.hiddenHeading}</h1>

        <div
          className={
            activePanel === null
              ? "flex w-full min-w-0 max-w-[480px] flex-col items-center gap-3.5 opacity-100 transition-opacity duration-200 sm:gap-4"
              : "pointer-events-none flex w-full min-w-0 max-w-[480px] flex-col items-center gap-3.5 opacity-0 transition-opacity duration-200 sm:gap-4"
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

          {supabaseConfigured ? (
            <div className="flex w-full flex-col items-center gap-2 pt-1">
              {stageUser.isSignedIn && stageUser.displayLabel ? (
                <p className="hud-wrap-anywhere max-w-full font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                  {siteContent.stage.exploreEventsLabel
                    ? stageUser.displayLabel
                    : ""}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {stageUser.isSignedIn ? (
                  <>
                    <Link
                      href="/profile"
                      className="hud-btn-press inline-flex min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                    >
                      <span className="hud-btn-clip inline-flex min-h-11 items-center bg-[var(--color-accent)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                        {siteContent.stage.myProfileLabel}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleStageSignOut}
                      disabled={signingOut}
                      className="hud-btn-press inline-flex min-h-11 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                    >
                      <span className="hud-btn-clip inline-flex min-h-11 bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
                        <span className="hud-btn-clip inline-flex min-h-[42px] items-center bg-[var(--color-surface)] px-3.5 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
                          {siteContent.stage.signOutStageLabel}
                        </span>
                      </span>
                    </button>
                  </>
                ) : (
                  <GoogleSignInButton
                    label={siteContent.stage.signInStageLabel}
                    nextPath="/profile"
                    variant="stage"
                  />
                )}
                <a
                  href={eventsItem.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(eventsItem);
                  }}
                  className="hud-btn-press inline-flex min-h-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                >
                  <span className="hud-btn-clip inline-flex min-h-11 bg-[var(--color-border)] p-[1px] hover:bg-[var(--color-accent)]">
                    <span className="hud-btn-clip inline-flex min-h-[42px] items-center bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text)]">
                      {siteContent.stage.exploreEventsLabel}
                    </span>
                  </span>
                </a>
              </div>
            </div>
          ) : (
            <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text)] sm:text-[13px]">
              {siteContent.stage.registrationPending}
            </p>
          )}
        </div>
      </section>

      <div className="relative z-20 flex w-full flex-col items-center gap-2.5 px-4 pb-2 md:px-16 lg:static lg:pl-[240px] lg:pr-20">
        <SocialRail />

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] lg:absolute lg:bottom-3 lg:left-20 lg:z-20">
          <span className="text-[var(--color-muted)] lg:hidden">
            {siteContent.stage.hudVersion}
          </span>
          {canOffer3dToggle ? (
            <button
              type="button"
              aria-pressed={force3d}
              aria-label={siteContent.stage.toggle3dAriaLabel}
              onClick={handleToggle3d}
              className={
                force3d
                  ? "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  : "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-accent)] focus-visible:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              }
            >
              {force3d
                ? siteContent.stage.toggle3dOnLabel
                : siteContent.stage.toggle3dOffLabel}
            </button>
          ) : null}
        </div>

        <p className="hud-wrap-anywhere inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 text-center font-mono text-[11px] text-[var(--color-muted)] sm:text-[12px]">
          <span>{siteContent.stage.scrollHint}</span>
          <span aria-hidden="true">↓</span>
        </p>
      </div>

      <LeftNav
        activePanel={activePanel}
        onSelect={handleSelect}
        onHoverPreview={handleHoverPreview}
        navLinkRefs={navLinkRefs}
        mobileOpen={mobileMenuOpen}
        onMobileOpenChange={setMobileMenuOpen}
        mobileTriggerRef={mobileTriggerRef}
        hideTrigger
      />

      <PreviewCard
        item={hoverItem}
        summary={hoverItem ? summaries[hoverItem.id] : ""}
        topOffset={hoverTop}
      />

      <PanelShell
        activePanel={activePanel}
        item={activeItem}
        summary={activeItem ? summaries[activeItem.id] : ""}
        events={events}
        siteSections={siteSections}
        onClose={handleClosePanel}
      />
      </div>
    </div>
  );
}
