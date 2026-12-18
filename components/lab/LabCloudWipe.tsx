"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";

interface LabCloudWipeProps {
  progressRef: MutableRefObject<number>;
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
  uniform float uIsLight;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm4(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      val += amp * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    if (uProgress < 0.18 || uProgress > 0.60) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y);
    float t = uTime * 0.12;

    vec2 q = vec2(
      fbm4(p * 2.1 + vec2(0.0, t)),
      fbm4(p * 2.1 + vec2(5.2, -t * 0.7))
    );
    float billow = fbm4(p * 2.4 + 1.8 * q - vec2(t * 0.5, uProgress * 2.8));

    float enterCurtain = smoothstep(0.22, 0.37, uProgress);
    float leaveCurtain = smoothstep(0.41, 0.56, uProgress);

    float bottomFront = -0.35 + enterCurtain * 1.75;
    float topClear = -0.35 + leaveCurtain * 1.75;

    float edgeWave = (billow - 0.5) * 0.42;
    float coverIn = 1.0 - smoothstep(bottomFront - 0.28, bottomFront + 0.12, vUv.y + edgeWave);
    float coverOut = smoothstep(topClear - 0.14, topClear + 0.26, vUv.y - edgeWave);

    float midPeak = smoothstep(0.355, 0.378, uProgress) * (1.0 - smoothstep(0.398, 0.425, uProgress));
    float cloudMask = clamp(max(coverIn * coverOut, midPeak), 0.0, 1.0);

    if (cloudMask < 0.005) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float rimHighlight = smoothstep(0.32, 0.85, billow + q.x * 0.28);
    float coreDensity = smoothstep(0.18, 0.72, billow);

    vec3 darkShadow = vec3(0.102, 0.090, 0.118);
    vec3 darkMid = vec3(0.239, 0.196, 0.251);
    vec3 darkPeach = vec3(0.851, 0.475, 0.357);
    vec3 darkGlow = vec3(0.957, 0.663, 0.494);

    vec3 darkColor = mix(darkShadow, darkMid, coreDensity);
    darkColor = mix(darkColor, darkPeach, rimHighlight * 0.72);
    darkColor = mix(darkColor, darkGlow, pow(rimHighlight, 2.2) * 0.68);

    vec3 lightShadow = vec3(0.820, 0.765, 0.710);
    vec3 lightMid = vec3(0.925, 0.875, 0.815);
    vec3 lightCopper = vec3(0.820, 0.490, 0.310);
    vec3 lightIvory = vec3(0.985, 0.955, 0.910);

    vec3 lightColor = mix(lightShadow, lightMid, coreDensity);
    lightColor = mix(lightColor, lightCopper, rimHighlight * 0.38);
    lightColor = mix(lightColor, lightIvory, pow(rimHighlight, 1.8) * 0.62);

    vec3 finalColor = mix(darkColor, lightColor, uIsLight);
    gl_FragColor = vec4(finalColor, cloudMask);
  }
`;

export function LabCloudWipe({ progressRef, isLight }: LabCloudWipeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isLightRef = useRef(isLight);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      const id = window.requestAnimationFrame(() => setFallbackMode(true));
      return () => window.cancelAnimationFrame(id);
    }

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
    let clearedIdle = false;

    function isActiveRange(progress: number): boolean {
      return progress >= 0.18 && progress <= 0.60;
    }

    function step(now: number) {
      rafId = 0;
      if (disposed || document.hidden || motionQuery.matches || !renderer) {
        return;
      }

      const p = progressRef.current;
      const dt = Math.min(Math.max((now - prevTime) * 0.001, 0), 0.05);
      prevTime = now;
      elapsed += dt;

      const targetLight = isLightRef.current ? 1 : 0;
      uniforms.uIsLight.value += (targetLight - uniforms.uIsLight.value) * 0.14;
      uniforms.uProgress.value = p;
      uniforms.uTime.value = elapsed;

      if (isActiveRange(p)) {
        clearedIdle = false;
        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(step);
      } else if (!clearedIdle) {
        renderer.clear();
        clearedIdle = true;
      }
    }

    function ensureRunning() {
      if (disposed || document.hidden || motionQuery.matches) return;
      if (isActiveRange(progressRef.current) && rafId === 0) {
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
        setFallbackMode(true);
      } else {
        setFallbackMode(false);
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
    window.addEventListener("lab-cinema-wake", ensureRunning);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      disposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("lab-cinema-wake", ensureRunning);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [progressRef]);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        style={{ opacity: "var(--lab-wipe-op, 0)" }}
        className={
          isLight
            ? "pointer-events-none fixed inset-0 z-10 bg-[#f2ebe0]"
            : "pointer-events-none fixed inset-0 z-10 bg-[#1a171e]"
        }
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10"
    />
  );
}
