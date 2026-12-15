"use client";

import { memo, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  buildSeeds,
  sampleCloudPositions,
  sampleCrystalLatticePositions,
  sampleGearPositions,
  sampleIngotPositions,
  sampleRingPositions,
  sampleWordmarkPositions,
} from "@/lib/particle-shapes";
import { SHAPE_INDEX, useParticleStore } from "@/lib/particle-store";

const STEEL_COLOR = new THREE.Color("#98A1AD");
const EMBER_COLOR = new THREE.Color("#FF6A1A");
const CORE_COLOR = new THREE.Color("#FFB380");
const LIGHT_STEEL_COLOR = new THREE.Color("#4E5866");
const LIGHT_EMBER_COLOR = new THREE.Color("#B83E00");
const LIGHT_CORE_COLOR = new THREE.Color("#D9621E");
const MORPH_DURATION_SEC = 1.2;
const INTRO_DURATION_SEC = 1.5;

const VERTEX_SHADER = `
  attribute vec3 aPosLattice;
  attribute vec3 aPosGear;
  attribute vec3 aPosIngot;
  attribute vec3 aPosRing;
  attribute vec3 aPosCloud;
  attribute vec3 aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform float uFrom;
  uniform float uTo;
  uniform float uMorph;
  uniform float uIntro;
  uniform float uOffsetX;
  uniform float uCameraZ;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uRadius;
  uniform float uPushStrength;

  varying float vEmber;
  varying float vAlpha;
  varying float vPhase;
  varying float vDepth;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  vec3 getShapePosition(float shapeIdx, vec3 wordPos, vec3 seed) {
    if (shapeIdx < 0.5) {
      return wordPos;
    }
    if (shapeIdx < 1.5) {
      vec3 p = aPosLattice;
      p.xz = rot2(uTime * 0.24) * p.xz;
      p.yz = rot2(0.32 + sin(uTime * 0.14) * 0.12) * p.yz;
      return p;
    }
    if (shapeIdx < 2.5) {
      vec3 p = aPosGear;
      p.xy = rot2(-uTime * 0.18) * p.xy;
      p.xz = rot2(sin(uTime * 0.2) * 0.18) * p.xz;
      return p;
    }
    if (shapeIdx < 3.5) {
      vec3 p = aPosIngot;
      p.xz = rot2(sin(uTime * 0.18) * 0.18) * p.xz;
      return p;
    }
    if (shapeIdx < 4.5) {
      vec3 p = aPosRing;
      p.xy = rot2(uTime * 0.16) * p.xy;
      p.yz = rot2(0.45 + sin(uTime * 0.22) * 0.12) * p.yz;
      return p;
    }
    vec3 p = aPosCloud;
    p.xz = rot2(uTime * 0.12) * p.xz;
    p.y += sin(uTime * 0.48 + seed.y * 6.2831853) * 0.14;
    return p;
  }

  void main() {
    float alphaSeed = aSeed.x;
    float phase = aSeed.y;
    float angle = aSeed.z;

    float delay = phase * 0.35;
    float localMorph = clamp((uMorph - delay) / (1.0 - 0.35), 0.0, 1.0);
    float eased = smoothstep(0.0, 1.0, localMorph);

    vec3 fromPos = getShapePosition(uFrom, position, aSeed);
    vec3 toPos = getShapePosition(uTo, position, aSeed);
    vec3 pos = mix(fromPos, toPos, eased);

    float arc = sin(eased * 3.14159265);
    pos.x += cos(angle * 6.2831853) * arc * 0.22;
    pos.y += sin(angle * 6.2831853) * arc * 0.22;
    pos.z += (phase - 0.5) * arc * 0.55;

    pos.x += sin(uTime * 0.8 + phase * 6.2831853) * 0.036;
    pos.y += cos(uTime * 0.7 + angle * 6.2831853) * 0.036;
    pos.z += sin(uTime * 0.55 + phase * 4.0) * 0.025;

    if (uIntro < 0.999) {
      float introLocal = clamp((uIntro - delay) / (1.0 - 0.35), 0.0, 1.0);
      float introEase = smoothstep(0.0, 1.0, introLocal);
      vec3 scattered = aPosCloud * 1.45 + vec3(
        cos(angle * 6.2831853),
        sin(angle * 6.2831853),
        phase - 0.5
      ) * 1.5;
      pos = mix(scattered, pos, introEase);
    }

    pos.x += uOffsetX;

    vec2 toParticle = pos.xy - uPointer;
    float dist = length(toParticle);
    float falloff = smoothstep(uRadius, 0.0, dist) * uPointerActive;

    vec2 pushDir = dist > 0.0001
      ? toParticle / dist
      : vec2(cos(angle * 6.2831853), sin(angle * 6.2831853));

    pos.xy += pushDir * (falloff * uPushStrength);
    pos.z += falloff * 0.28;

    vEmber = clamp(falloff * 1.15, 0.0, 1.0);
    vAlpha = mix(0.35, 0.9, alphaSeed);
    vPhase = phase;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float viewDepth = max(-mvPosition.z, 0.5);
    vDepth = clamp(smoothstep(uCameraZ + 2.2, uCameraZ - 1.2, viewDepth), 0.0, 1.0);
    gl_PointSize = clamp(
      (uPointSize * (1.0 + vEmber * 0.45) * uPixelRatio) / viewDepth,
      1.5,
      14.0
    );
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uSteelColor;
  uniform vec3 uEmberColor;
  uniform vec3 uCoreColor;
  uniform float uCoreMix;

  varying float vEmber;
  varying float vAlpha;
  varying float vPhase;
  varying float vDepth;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;

    float edge = smoothstep(0.5, 0.14, d);
    float coreMask = smoothstep(0.28, 0.02, d) * vEmber * uCoreMix;
    float flicker = 0.6 + 0.4 * sin(uTime * 19.0 + vPhase * 37.6991);
    vec3 baseColor = mix(uSteelColor, uEmberColor, vEmber);
    vec3 color = mix(baseColor, uCoreColor, coreMask) * mix(0.86, 1.08, vDepth);
    float alpha = clamp(
      vAlpha * edge * mix(0.62, 1.05, vDepth) * mix(1.0, flicker, vEmber),
      0.0,
      1.0
    );

    gl_FragColor = vec4(color, alpha);
  }
`;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export interface ParticleCanvasProps {
  offsetX?: number;
  showStats?: boolean;
  intro?: boolean;
  onError?: () => void;
}

const ParticleCanvas = memo(function ParticleCanvas({
  offsetX = 0,
  showStats = false,
  intro = false,
  onError,
}: ParticleCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { targetShape } = useParticleStore();
  const targetShapeRef = useRef<number>(SHAPE_INDEX[targetShape]);
  const offsetXRef = useRef<number>(offsetX);
  const introRef = useRef<boolean>(intro);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    targetShapeRef.current = SHAPE_INDEX[targetShape];
  }, [targetShape]);

  useEffect(() => {
    offsetXRef.current = offsetX;
  }, [offsetX]);

  useEffect(() => {
    introRef.current = intro;
  }, [intro]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const [stats, setStats] = useState<{
    fps: number;
    count: number;
    reduced: boolean;
  }>({
    fps: 0,
    count: 0,
    reduced: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
      if (!renderer.getContext()) {
        renderer.dispose();
        onErrorRef.current?.();
        return;
      }
      renderer.debug.checkShaderErrors = process.env.NODE_ENV === "development";
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("ParticleCanvas WebGL initialization failed:", error);
      }
      onErrorRef.current?.();
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const isNarrow = width < 768;
    const baseCount = isNarrow ? 3500 : 9000;
    let activeCount = baseCount;
    let hasReducedParticles = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);

    function applyCameraMetrics(w: number, h: number) {
      const aspect = w / Math.max(h, 1);
      const isPortraitMobile = w < 768 && h >= w;
      const isShortLandscape = h < 520 && w > h;

      camera.aspect = aspect;
      if (isPortraitMobile) {
        camera.position.y = -1.15;
        camera.position.z = aspect < 0.62 ? 10.8 : aspect < 0.75 ? 9.8 : 9.2;
      } else if (isShortLandscape) {
        camera.position.y = -0.9;
        camera.position.z = 9.0;
      } else {
        camera.position.y = -0.45;
        camera.position.z = w < 768 ? 9.5 : 7.5;
      }
      camera.updateProjectionMatrix();
    }

    function getVisibleHeightAtZ0(): number {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      return 2 * Math.tan(vFov / 2) * camera.position.z;
    }

    function getVisibleWidthAtZ0(): number {
      return getVisibleHeightAtZ0() * camera.aspect;
    }

    applyCameraMetrics(width, height);
    let visibleWidth = getVisibleWidthAtZ0();
    const visibleHeight = getVisibleHeightAtZ0();
    const isInitialShortLandscape = height < 520 && width > height;
    const wordWidth = isInitialShortLandscape
      ? Math.min(visibleWidth * 0.56, visibleHeight * 1.15)
      : visibleWidth * (isNarrow ? 0.84 : 0.72);
    const shapeScale = isNarrow ? 1.55 : 2.1;

    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let points: THREE.Points | null = null;
    let uniforms: {
      uTime: { value: number };
      uPixelRatio: { value: number };
      uPointSize: { value: number };
      uFrom: { value: number };
      uTo: { value: number };
      uMorph: { value: number };
      uIntro: { value: number };
      uOffsetX: { value: number };
      uCameraZ: { value: number };
      uPointer: { value: THREE.Vector2 };
      uPointerActive: { value: number };
      uRadius: { value: number };
      uPushStrength: { value: number };
      uSteelColor: { value: THREE.Color };
      uEmberColor: { value: THREE.Color };
      uCoreColor: { value: THREE.Color };
      uCoreMix: { value: number };
    };

    const initialIsLight = document.documentElement.dataset.theme === "light";
    const targetSteelColor = (
      initialIsLight ? LIGHT_STEEL_COLOR : STEEL_COLOR
    ).clone();
    const targetEmberColor = (
      initialIsLight ? LIGHT_EMBER_COLOR : EMBER_COLOR
    ).clone();
    const targetCoreColor = (
      initialIsLight ? LIGHT_CORE_COLOR : CORE_COLOR
    ).clone();
    let targetCoreMix = initialIsLight ? 0.35 : 0.85;

    const initialIdx = targetShapeRef.current;
    let introActive = introRef.current;

    try {
      const wordPositions = sampleWordmarkPositions(baseCount, wordWidth);
      const latticePositions = sampleCrystalLatticePositions(
        baseCount,
        shapeScale
      );
      const gearPositions = sampleGearPositions(baseCount, shapeScale * 0.78);
      const ingotPositions = sampleIngotPositions(baseCount, shapeScale * 0.82);
      const ringPositions = sampleRingPositions(baseCount, shapeScale);
      const cloudPositions = sampleCloudPositions(baseCount, shapeScale);
      const seeds = buildSeeds(baseCount);

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(wordPositions, 3)
      );
      geometry.setAttribute(
        "aPosLattice",
        new THREE.BufferAttribute(latticePositions, 3)
      );
      geometry.setAttribute("aPosGear", new THREE.BufferAttribute(gearPositions, 3));
      geometry.setAttribute(
        "aPosIngot",
        new THREE.BufferAttribute(ingotPositions, 3)
      );
      geometry.setAttribute("aPosRing", new THREE.BufferAttribute(ringPositions, 3));
      geometry.setAttribute(
        "aPosCloud",
        new THREE.BufferAttribute(cloudPositions, 3)
      );
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
      geometry.setDrawRange(0, activeCount);

      uniforms = {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uPointSize: { value: isNarrow ? 15.0 : 19.0 },
        uFrom: { value: initialIdx },
        uTo: { value: initialIdx },
        uMorph: { value: 1 },
        uIntro: { value: introActive ? 0 : 1 },
        uOffsetX: {
          value: (offsetXRef.current / Math.max(width, 1)) * visibleWidth,
        },
        uCameraZ: { value: camera.position.z },
        uPointer: { value: new THREE.Vector2(999, 999) },
        uPointerActive: { value: 0 },
        uRadius: { value: isNarrow ? 1.1 : 1.45 },
        uPushStrength: { value: isNarrow ? 0.42 : 0.58 },
        uSteelColor: { value: targetSteelColor.clone() },
        uEmberColor: { value: targetEmberColor.clone() },
        uCoreColor: { value: targetCoreColor.clone() },
        uCoreMix: { value: targetCoreMix },
      };

      material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });

      points = new THREE.Points(geometry, material);
      scene.add(points);
      applyPointsScale(width, height);
      renderer.compile(scene, camera);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("ParticleCanvas shader/buffer setup failed:", error);
      }
      geometry?.dispose();
      material?.dispose();
      renderer.dispose();
      onErrorRef.current?.();
      return;
    }

    container.appendChild(renderer.domElement);

    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerCurrent = new THREE.Vector2(0, 0);
    const ndcVec = new THREE.Vector3();
    let hasManualPointer = false;
    let isTouchActive = false;
    let lastInteractionSec = 0;

    let elapsedSec = 0;
    let introElapsedSec = 0;
    let fromIdx = initialIdx;
    let toIdx = initialIdx;
    let morphElapsedSec = MORPH_DURATION_SEC;
    let morphProgress = 1;

    function updatePointerFromClient(clientX: number, clientY: number) {
      const nx = (clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -(clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      ndcVec.set(nx, ny, 0.5).unproject(camera);
      const dir = ndcVec.sub(camera.position).normalize();
      if (Math.abs(dir.z) < 0.0001) return;
      const distance = -camera.position.z / dir.z;
      const worldPos = camera.position.clone().add(dir.multiplyScalar(distance));
      pointerTarget.set(worldPos.x, worldPos.y);
      hasManualPointer = true;
      lastInteractionSec = elapsedSec;
    }

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      if (isTouchActive) return;
      updatePointerFromClient(e.clientX, e.clientY);
    }

    function handlePointerLeave() {
      if (!isTouchActive) hasManualPointer = false;
    }

    function handleTouchStart(e: TouchEvent) {
      if (e.touches.length > 0) {
        isTouchActive = true;
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    }

    function handleTouchMove(e: TouchEvent) {
      if (e.touches.length > 0) {
        isTouchActive = true;
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    }

    function handleTouchEnd() {
      isTouchActive = false;
      hasManualPointer = false;
    }

    function applyPointsScale(w: number, h: number) {
      if (!points) return;
      const curVisibleHeight = getVisibleHeightAtZ0();
      const curVisibleWidth = getVisibleWidthAtZ0();
      const maxW = curVisibleWidth * (w < 768 ? 0.84 : 0.72);
      const widthScale = maxW / Math.max(wordWidth, 0.001);
      const isShortLandscape = h < 520 && w > h;
      if (isShortLandscape) {
        const wordHeight = wordWidth * 0.25;
        const heightScale =
          (curVisibleHeight * 0.26) / Math.max(wordHeight, 0.001);
        points.scale.setScalar(
          THREE.MathUtils.clamp(Math.min(widthScale, heightScale), 0.4, 1.0)
        );
      } else {
        points.scale.setScalar(
          THREE.MathUtils.clamp(Math.min(1.0, widthScale), 0.45, 1.0)
        );
      }
    }

    function handleResize() {
      if (!renderer) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      applyCameraMetrics(w, h);
      visibleWidth = getVisibleWidthAtZ0();
      applyPointsScale(w, h);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      uniforms.uPixelRatio.value = nextDpr;
      uniforms.uCameraZ.value = camera.position.z;
    }

    let rafId = 0;
    let paused = document.hidden;
    let contextLost = false;
    let restoreTimer: number | null = null;
    let prevFrameNow = performance.now();
    let fpsFrames = 0;
    let fpsWindowStart = performance.now();
    let perfSamples = 0;
    let perfDurationSum = 0;

    function renderFrame(now: number) {
      if (paused || contextLost || !renderer) return;

      const rawFrameMs = now - prevFrameNow;
      prevFrameNow = now;
      const clampedFrameMs = Number.isFinite(rawFrameMs)
        ? Math.min(Math.max(rawFrameMs, 0), 50)
        : 0;
      const dtSec = clampedFrameMs * 0.001;

      if (!hasReducedParticles) {
        perfDurationSum += clampedFrameMs;
        perfSamples += 1;
        if (perfSamples >= 60) {
          const avgFrameMs = perfDurationSum / perfSamples;
          if (avgFrameMs > 22) {
            hasReducedParticles = true;
            activeCount = Math.floor(baseCount * 0.6);
            geometry?.setDrawRange(0, activeCount);
          }
          perfDurationSum = 0;
          perfSamples = 0;
        }
      }

      const desiredIdx = targetShapeRef.current;
      if (desiredIdx !== toIdx) {
        const nearerShape = morphProgress > 0.5 ? toIdx : fromIdx;
        if (nearerShape === desiredIdx && fromIdx !== toIdx) {
          fromIdx = toIdx;
          toIdx = desiredIdx;
          morphElapsedSec = (1 - morphProgress) * MORPH_DURATION_SEC;
        } else {
          fromIdx = nearerShape;
          toIdx = desiredIdx;
          morphElapsedSec = 0;
        }
      }

      if (fromIdx === toIdx) {
        morphProgress = 1;
      } else {
        morphElapsedSec = Math.min(MORPH_DURATION_SEC, morphElapsedSec + dtSec);
        const linear = Math.min(1, morphElapsedSec / MORPH_DURATION_SEC);
        morphProgress = easeInOutCubic(linear);
        if (linear >= 1) {
          fromIdx = toIdx;
          morphProgress = 1;
        }
      }

      uniforms.uFrom.value = fromIdx;
      uniforms.uTo.value = toIdx;
      uniforms.uMorph.value = morphProgress;

      if (introActive) {
        introElapsedSec = Math.min(INTRO_DURATION_SEC, introElapsedSec + dtSec);
        const introLinear = Math.min(1, introElapsedSec / INTRO_DURATION_SEC);
        uniforms.uIntro.value = easeInOutCubic(introLinear);
        if (introLinear >= 1) {
          uniforms.uIntro.value = 1;
          introActive = false;
        }
      }

      const targetOffsetWorld =
        (offsetXRef.current / Math.max(window.innerWidth, 1)) * visibleWidth;
      uniforms.uOffsetX.value = THREE.MathUtils.lerp(
        uniforms.uOffsetX.value,
        targetOffsetWorld,
        1 - Math.exp(-8 * dtSec)
      );

      elapsedSec += dtSec;
      uniforms.uTime.value = elapsedSec;

      const useWander =
        !hasManualPointer ||
        (!isTouchActive && elapsedSec - lastInteractionSec > 4.5);

      if (useWander) {
        const wanderX =
          uniforms.uOffsetX.value + Math.sin(elapsedSec * 0.52) * (wordWidth * 0.34);
        const wanderY = Math.sin(elapsedSec * 0.85) * 0.36;
        pointerTarget.set(wanderX, wanderY);
        uniforms.uPointerActive.value = THREE.MathUtils.lerp(
          uniforms.uPointerActive.value,
          0.75,
          0.06
        );
      } else {
        uniforms.uPointerActive.value = THREE.MathUtils.lerp(
          uniforms.uPointerActive.value,
          1.0,
          0.14
        );
      }

      pointerCurrent.lerp(pointerTarget, useWander ? 0.05 : 0.18);
      uniforms.uPointer.value.copy(pointerCurrent);

      const themeLerp = 1 - Math.exp(-12 * dtSec);
      uniforms.uSteelColor.value.lerp(targetSteelColor, themeLerp);
      uniforms.uEmberColor.value.lerp(targetEmberColor, themeLerp);
      uniforms.uCoreColor.value.lerp(targetCoreColor, themeLerp);
      uniforms.uCoreMix.value = THREE.MathUtils.lerp(
        uniforms.uCoreMix.value,
        targetCoreMix,
        themeLerp
      );

      try {
        renderer.render(scene, camera);
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("ParticleCanvas render failed:", error);
        }
        onErrorRef.current?.();
        return;
      }

      if (showStats) {
        fpsFrames += 1;
        const fpsDelta = now - fpsWindowStart;
        if (fpsDelta >= 500) {
          setStats({
            fps: Math.round((fpsFrames * 1000) / fpsDelta),
            count: activeCount,
            reduced: hasReducedParticles,
          });
          fpsFrames = 0;
          fpsWindowStart = now;
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    }

    function handleContextLost(event: Event) {
      event.preventDefault();
      contextLost = true;
      paused = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (restoreTimer !== null) {
        window.clearTimeout(restoreTimer);
      }
      restoreTimer = window.setTimeout(() => {
        if (contextLost) {
          onErrorRef.current?.();
        }
      }, 3000);
    }

    function handleContextRestored() {
      if (restoreTimer !== null) {
        window.clearTimeout(restoreTimer);
        restoreTimer = null;
      }
      contextLost = false;
      if (!renderer) {
        onErrorRef.current?.();
        return;
      }
      try {
        renderer.compile(scene, camera);
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("ParticleCanvas context restore failed:", error);
        }
        onErrorRef.current?.();
        return;
      }
      paused = document.hidden;
      prevFrameNow = performance.now();
      if (!paused && rafId === 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        paused = true;
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (paused && !contextLost) {
        paused = false;
        prevFrameNow = performance.now();
        fpsFrames = 0;
        fpsWindowStart = performance.now();
        perfSamples = 0;
        perfDurationSum = 0;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    renderer.domElement.addEventListener(
      "webglcontextrestored",
      handleContextRestored
    );
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    function syncThemeColors() {
      const isLight = document.documentElement.dataset.theme === "light";
      targetSteelColor.copy(isLight ? LIGHT_STEEL_COLOR : STEEL_COLOR);
      targetEmberColor.copy(isLight ? LIGHT_EMBER_COLOR : EMBER_COLOR);
      targetCoreColor.copy(isLight ? LIGHT_CORE_COLOR : CORE_COLOR);
      targetCoreMix = isLight ? 0.35 : 0.85;
    }

    const themeObserver = new MutationObserver(syncThemeColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    if (!paused) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      themeObserver.disconnect();
      renderer?.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );
      renderer?.domElement.removeEventListener(
        "webglcontextrestored",
        handleContextRestored
      );
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [showStats]);

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
      {process.env.NODE_ENV === "development" && showStats ? (
        <div className="pointer-events-none fixed bottom-2 right-3 z-40 font-mono text-[11px] text-[var(--color-muted)]">
          {stats.fps} FPS · {stats.count.toLocaleString()} PTS
          {stats.reduced ? " (60%)" : ""} · SHAPE: {targetShape} · FALLBACK: none
        </div>
      ) : null}
    </>
  );
});

export default ParticleCanvas;
