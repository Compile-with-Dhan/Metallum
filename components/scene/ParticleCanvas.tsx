"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const STEEL_COLOR = new THREE.Color("#98A1AD");
const EMBER_COLOR = new THREE.Color("#FF6A1A");

const VERTEX_SHADER = `
  attribute vec3 aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uRadius;
  uniform float uPushStrength;

  varying float vEmber;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    float alphaSeed = aSeed.x;
    float phase = aSeed.y;
    float angle = aSeed.z;

    vec3 pos = position;
    pos.x += sin(uTime * 0.75 + phase * 6.2831853) * 0.032;
    pos.y += cos(uTime * 0.65 + angle * 6.2831853) * 0.032;
    pos.z += sin(uTime * 0.55 + phase * 4.0) * 0.025;

    vec2 toParticle = pos.xy - uPointer;
    float dist = length(toParticle);
    float falloff = smoothstep(uRadius, 0.0, dist) * uPointerActive;

    vec2 pushDir = dist > 0.0001
      ? toParticle / dist
      : vec2(cos(angle * 6.2831853), sin(angle * 6.2831853));

    float elastic = falloff * uPushStrength;
    pos.xy += pushDir * elastic;
    pos.z += falloff * 0.28;

    vEmber = clamp(falloff * 1.15, 0.0, 1.0);
    vAlpha = mix(0.35, 0.9, alphaSeed);
    vPhase = phase;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp((uPointSize * (1.0 + vEmber * 0.45) * uPixelRatio) / max(-mvPosition.z, 0.5), 1.5, 14.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uSteelColor;
  uniform vec3 uEmberColor;

  varying float vEmber;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;

    float edge = smoothstep(0.5, 0.16, d);
    float flicker = 0.6 + 0.4 * sin(uTime * 19.0 + vPhase * 37.6991);
    vec3 color = mix(uSteelColor, uEmberColor, vEmber);
    float alpha = vAlpha * edge * mix(1.0, flicker, vEmber);

    gl_FragColor = vec4(color, alpha);
  }
`;

function sampleWordmarkPositions(count: number, wordWidth: number): {
  positions: Float32Array;
  seeds: Float32Array;
} {
  const canvasWidth = 1024;
  const canvasHeight = 256;
  const offscreen = document.createElement("canvas");
  offscreen.width = canvasWidth;
  offscreen.height = canvasHeight;

  const ctx = offscreen.getContext("2d");
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);

  const sampled: Array<[number, number]> = [];

  if (ctx) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 172px "Barlow Condensed", Arial, sans-serif';
    ctx.fillText("METALLUM", canvasWidth / 2, canvasHeight / 2 + 4);

    const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight).data;
    const step = count <= 4000 ? 3 : 2;
    for (let y = 0; y < canvasHeight; y += step) {
      for (let x = 0; x < canvasWidth; x += step) {
        const alpha = imageData[(y * canvasWidth + x) * 4 + 3];
        if (alpha > 120) {
          sampled.push([x, y]);
        }
      }
    }
  }

  for (let i = sampled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = sampled[i];
    sampled[i] = sampled[j];
    sampled[j] = tmp;
  }

  const aspectHeight = wordWidth * (canvasHeight / canvasWidth);

  for (let i = 0; i < count; i += 1) {
    let nx = (Math.random() - 0.5) * wordWidth;
    let ny = (Math.random() - 0.5) * aspectHeight * 0.4;

    if (sampled.length > 0) {
      const [px, py] = sampled[i % sampled.length];
      nx = (px / canvasWidth - 0.5) * wordWidth + (Math.random() - 0.5) * 0.03;
      ny = (0.5 - py / canvasHeight) * aspectHeight + (Math.random() - 0.5) * 0.03;
    }

    positions[i * 3] = nx;
    positions[i * 3 + 1] = ny;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.16;

    seeds[i * 3] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = Math.random();
  }

  return { positions, seeds };
}

export default function ParticleCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [stats, setStats] = useState<{ fps: number; count: number }>({
    fps: 0,
    count: 0,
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
    } catch {
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const isNarrow = width < 768;
    const count = isNarrow ? 3500 : 9000;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = isNarrow ? 9.5 : 7.5;

    function getVisibleWidthAtZ0(): number {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const visibleHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
      return visibleHeight * camera.aspect;
    }

    const visibleWidth = getVisibleWidthAtZ0();
    const wordWidth = visibleWidth * (isNarrow ? 0.88 : 0.72);
    const { positions, seeds } = sampleWordmarkPositions(count, wordWidth);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uPointSize: { value: isNarrow ? 15.0 : 19.0 },
      uPointer: { value: new THREE.Vector2(999, 999) },
      uPointerActive: { value: 0 },
      uRadius: { value: isNarrow ? 1.1 : 1.45 },
      uPushStrength: { value: isNarrow ? 0.42 : 0.58 },
      uSteelColor: { value: STEEL_COLOR },
      uEmberColor: { value: EMBER_COLOR },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerCurrent = new THREE.Vector2(0, 0);
    const ndcVec = new THREE.Vector3();
    let hasManualPointer = false;
    let isTouchActive = false;
    let lastInteractionTime = 0;

    function updatePointerFromClient(clientX: number, clientY: number) {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = -(clientY / window.innerHeight) * 2 + 1;
      ndcVec.set(nx, ny, 0.5).unproject(camera);
      const dir = ndcVec.sub(camera.position).normalize();
      const distance = -camera.position.z / dir.z;
      const worldPos = camera.position.clone().add(dir.multiplyScalar(distance));
      pointerTarget.set(worldPos.x, worldPos.y);
      hasManualPointer = true;
      lastInteractionTime = performance.now();
    }

    function handleMouseMove(e: MouseEvent) {
      if (isTouchActive) return;
      updatePointerFromClient(e.clientX, e.clientY);
    }

    function handleMouseLeave() {
      if (!isTouchActive) {
        hasManualPointer = false;
      }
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

    function handleResize() {
      if (!renderer) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 9.5 : 7.5;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      uniforms.uPixelRatio.value = nextDpr;
    }

    let rafId = 0;
    let paused = document.hidden;
    let startTime = performance.now();
    let fpsFrames = 0;
    let fpsWindowStart = performance.now();

    function renderFrame(now: number) {
      if (paused || !renderer) return;

      const elapsed = (now - startTime) * 0.001;
      uniforms.uTime.value = elapsed;

      const useWander =
        !hasManualPointer ||
        (!isTouchActive && now - lastInteractionTime > 4500);

      if (useWander) {
        const wanderX = Math.sin(elapsed * 0.52) * (wordWidth * 0.34);
        const wanderY = Math.sin(elapsed * 0.85) * 0.28;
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

      renderer.render(scene, camera);

      fpsFrames += 1;
      const fpsDelta = now - fpsWindowStart;
      if (fpsDelta >= 500) {
        setStats({
          fps: Math.round((fpsFrames * 1000) / fpsDelta),
          count,
        });
        fpsFrames = 0;
        fpsWindowStart = now;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        paused = true;
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (paused) {
        paused = false;
        fpsFrames = 0;
        fpsWindowStart = performance.now();
        startTime = performance.now() - uniforms.uTime.value * 1000;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (!paused) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
      <div className="pointer-events-none fixed bottom-3 right-3 z-40 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[12px] text-[var(--color-text)]">
        {stats.fps} FPS · {stats.count.toLocaleString()} PTS
      </div>
    </>
  );
}
