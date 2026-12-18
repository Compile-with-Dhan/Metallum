"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";

interface LabProceduralRotundaProps {
  progressRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  visible: boolean;
  isLight: boolean;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform float uProgress;
  uniform float uTime;
  uniform float uAspect;
  uniform vec2 uPointer;
  uniform float uIsLight;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(3.1, 7.4);
      a *= 0.5;
    }
    return v;
  }

  float brazierGlow(vec2 p, vec2 pos, float t) {
    vec2 d = p - pos;
    float sway = sin(t * 5.0 + pos.x * 10.0) * 0.008;
    float flame = smoothstep(0.075, 0.0, length(vec2(d.x - sway * smoothstep(0.0, 0.08, d.y), d.y * 0.65 - 0.02)));
    float halo = smoothstep(0.28, 0.0, length(d)) * (0.45 + 0.15 * sin(t * 7.2 + pos.x * 8.0));
    return flame * 1.15 + halo * 0.65;
  }

  void main() {
    float t = uTime;
    float tiltT = smoothstep(0.38, 0.88, uProgress);
    float pitchOffset = mix(-0.34, 0.10, tiltT);
    vec2 p = vec2(
      (vUv.x - 0.5) * uAspect + uPointer.x * 0.04,
      vUv.y - 0.48 + pitchOffset + uPointer.y * 0.025
    );

    vec3 darkSkyTop = vec3(0.094, 0.075, 0.118);
    vec3 darkSkyMid = vec3(0.431, 0.200, 0.224);
    vec3 darkSkyLow = vec3(0.910, 0.490, 0.267);
    vec3 darkSkySun = vec3(1.000, 0.827, 0.541);

    float skyY = clamp(p.y * 0.95 + 0.42, 0.0, 1.0);
    vec3 skyColor = mix(darkSkyLow, darkSkyMid, smoothstep(0.12, 0.52, skyY));
    skyColor = mix(skyColor, darkSkyTop, smoothstep(0.48, 0.92, skyY));

    vec2 sunPos = vec2(0.0, 0.05);
    float sunDist = length(p - sunPos);
    float sunCore = smoothstep(0.145, 0.118, sunDist);
    float sunCorona = exp(-sunDist * 4.2) * 0.72;

    float rayAngle = atan(p.y - sunPos.y, p.x - sunPos.x);
    float rays = (0.5 + 0.5 * sin(rayAngle * 14.0 + t * 0.18)) *
      (0.5 + 0.5 * cos(rayAngle * 7.0 - t * 0.12));
    float rayMask = exp(-sunDist * 2.2) * smoothstep(-0.08, 0.22, p.y - sunPos.y) * rays * 0.24;

    skyColor += darkSkySun * (sunCorona + rayMask);
    skyColor = mix(skyColor, darkSkySun, sunCore * 0.95);

    float cloudDensity = fbm(vec2(p.x * 2.4 + t * 0.035, p.y * 4.2));
    float cloudBand = smoothstep(0.18, -0.18, p.y + (cloudDensity - 0.5) * 0.18);
    vec3 cloudShade = mix(vec3(0.18, 0.12, 0.16), vec3(0.76, 0.38, 0.24), smoothstep(0.35, 0.82, cloudDensity));
    cloudShade += darkSkySun * exp(-abs(p.x) * 2.2) * smoothstep(0.35, 0.85, cloudDensity) * 0.32;
    skyColor = mix(skyColor, cloudShade, cloudBand * 0.88);

    float lightSkyBlend = uIsLight * 0.28;
    skyColor = mix(skyColor, skyColor * 1.12 + vec3(0.12, 0.10, 0.08), lightSkyBlend);

    float archCurve = 0.44 - p.x * p.x * 0.36;
    float domeMask = smoothstep(archCurve - 0.015, archCurve + 0.025, p.y);
    float ribLines = pow(abs(sin(p.x * 18.0)), 14.0) * 0.35;

    float pillarSpacing = 0.42;
    float pillarSpan = step(0.28, abs(p.x));
    float pillarLocal = abs(mod(abs(p.x) + pillarSpacing * 0.5, pillarSpacing) - pillarSpacing * 0.5);
    float pillarHalfW = 0.055 + 0.02 * abs(p.x);
    float pillarMask = smoothstep(pillarHalfW + 0.01, pillarHalfW - 0.006, pillarLocal) * pillarSpan;
    float flute = sin(pillarLocal * 120.0) * 0.08;

    float floorLine = -0.16 - abs(p.x) * 0.035;
    float parapetMask = smoothstep(floorLine + 0.012, floorLine - 0.012, p.y);
    float archBand = smoothstep(0.018, 0.0, abs(p.y - archCurve));

    float stoneMask = clamp(max(max(domeMask, pillarMask), parapetMask), 0.0, 1.0);
    vec3 stoneBase = mix(vec3(0.055, 0.062, 0.078), vec3(0.165, 0.132, 0.122), lightSkyBlend);
    vec3 rimBronze = vec3(0.84, 0.54, 0.28);
    vec3 archColor = stoneBase + vec3(flute) * 0.4 + rimBronze * (archBand * 0.55 + domeMask * ribLines * 0.5);
    archColor += darkSkyLow * exp(-abs(p.x) * 2.5) * 0.14 * (1.0 - domeMask);

    vec3 sceneCol = mix(skyColor, archColor, stoneMask);

    float bLeft = brazierGlow(p, vec2(-0.36, -0.12), t);
    float bRight = brazierGlow(p, vec2(0.36, -0.12), t);
    float bTotal = bLeft + bRight;
    vec3 brazierCol = mix(vec3(1.0, 0.38, 0.08), vec3(1.0, 0.85, 0.50), clamp(bTotal, 0.0, 1.0));
    sceneCol += brazierCol * bTotal * 0.82;

    gl_FragColor = vec4(sceneCol, 1.0);
  }
`;

export function LabProceduralRotunda({
  progressRef,
  pointerRef,
  visible,
  isLight,
}: LabProceduralRotundaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const visibleRef = useRef(visible);
  const isLightRef = useRef(isLight);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    visibleRef.current = visible;
    if (visible) {
      window.dispatchEvent(new Event("lab-rotunda-wake"));
    }
  }, [visible]);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
        premultipliedAlpha: false,
      });
    } catch {
      const id = window.requestAnimationFrame(() => setFallbackMode(true));
      return () => window.cancelAnimationFrame(id);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uProgress: { value: progressRef.current },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uIsLight: { value: isLightRef.current ? 1 : 0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    function resize() {
      if (!renderer || !container) return;
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);
      uniforms.uAspect.value = width / height;
    }

    resize();

    let rafId = 0;
    let disposed = false;
    let prevTime = performance.now();
    let elapsed = 0;

    function renderSingleFrame() {
      if (!renderer || disposed) return;
      uniforms.uProgress.value = progressRef.current;
      uniforms.uIsLight.value = isLightRef.current ? 1 : 0;
      renderer.render(scene, camera);
    }

    function step(now: number) {
      rafId = 0;
      if (disposed || document.hidden || !visibleRef.current || !renderer) {
        return;
      }

      const dt = Math.min(Math.max((now - prevTime) * 0.001, 0), 0.05);
      prevTime = now;

      if (!motionQuery.matches) {
        elapsed += dt;
      }

      const targetLight = isLightRef.current ? 1 : 0;
      uniforms.uIsLight.value += (targetLight - uniforms.uIsLight.value) * 0.14;
      uniforms.uProgress.value = progressRef.current;
      uniforms.uTime.value = elapsed;
      uniforms.uPointer.value.lerp(
        new THREE.Vector2(pointerRef.current.x, pointerRef.current.y),
        0.1
      );

      renderer.render(scene, camera);

      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    function ensureRunning() {
      if (disposed || document.hidden || !visibleRef.current) {
        return;
      }
      if (motionQuery.matches) {
        renderSingleFrame();
        return;
      }
      if (rafId === 0) {
        prevTime = performance.now();
        rafId = window.requestAnimationFrame(step);
      }
    }

    ensureRunning();

    function handleMotionChange() {
      if (motionQuery.matches) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        renderSingleFrame();
      } else {
        ensureRunning();
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        ensureRunning();
      }
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("lab-rotunda-wake", ensureRunning);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      disposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("lab-rotunda-wake", ensureRunning);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [progressRef, pointerRef]);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(60% 45% at 50% 62%, rgba(232,125,68,0.45) 0%, rgba(242,240,235,0.95) 75%)"
            : "radial-gradient(60% 45% at 50% 62%, rgba(232,125,68,0.45) 0%, rgba(24,19,30,0.98) 75%)",
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    />
  );
}
