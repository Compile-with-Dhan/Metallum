"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const STEEL_COLOR = new THREE.Color("#98A1AD");
const EMBER_COLOR = new THREE.Color("#FF6A1A");

const VERTEX_SHADER = `
  attribute vec3 aPosLattice;
  attribute vec3 aPosGear;
  attribute vec3 aPosIngot;
  attribute vec3 aSeed;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform float uFromScene;
  uniform float uToScene;
  uniform float uMorph;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uRadius;
  uniform float uPushStrength;

  varying float vEmber;
  varying float vAlpha;
  varying float vPhase;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  vec3 getScenePosition(float sceneIdx, vec3 wordPos, vec3 seed) {
    if (sceneIdx < 0.5) {
      return wordPos;
    }
    if (sceneIdx < 1.5) {
      vec3 p = aPosLattice;
      p.xz = rot2(uTime * 0.24) * p.xz;
      p.yz = rot2(0.32 + sin(uTime * 0.14) * 0.12) * p.yz;
      return p;
    }
    if (sceneIdx < 2.5) {
      vec3 p = aPosGear;
      p.xy = rot2(-uTime * 0.18) * p.xy;
      p.xz = rot2(sin(uTime * 0.2) * 0.18) * p.xz;
      return p;
    }
    if (sceneIdx < 3.5) {
      vec3 p = aPosIngot;
      p.xz = rot2(sin(uTime * 0.18) * 0.16) * p.xz;
      return p;
    }
    if (sceneIdx < 4.5) {
      return wordPos * 0.92;
    }
    float angA = seed.y * 6.2831853 + uTime * 0.12;
    float angB = seed.z * 3.1415926;
    float rad = 1.2 + seed.x * 2.6;
    return vec3(
      cos(angA) * sin(angB) * rad * 1.45,
      cos(angB) * rad * 0.9 + sin(uTime * 0.4 + seed.y * 6.28) * 0.18,
      sin(angA) * sin(angB) * rad * 0.8
    );
  }

  float getSceneAlphaMultiplier(float sceneIdx) {
    if (sceneIdx > 3.5 && sceneIdx < 4.5) {
      return 0.52;
    }
    if (sceneIdx > 4.5) {
      return 0.68;
    }
    return 1.0;
  }

  void main() {
    float alphaSeed = aSeed.x;
    float phase = aSeed.y;
    float angle = aSeed.z;

    float delay = phase * 0.42;
    float localMorph = clamp((uMorph - delay) / (1.0 - 0.42), 0.0, 1.0);
    float eased = smoothstep(0.0, 1.0, localMorph);

    vec3 fromPos = getScenePosition(uFromScene, position, aSeed);
    vec3 toPos = getScenePosition(uToScene, position, aSeed);
    vec3 pos = mix(fromPos, toPos, eased);

    float arc = sin(eased * 3.14159265);
    pos.x += cos(angle * 6.2831853) * arc * 0.22;
    pos.y += sin(angle * 6.2831853) * arc * 0.22;
    pos.z += (phase - 0.5) * arc * 0.55;

    float driftAmp = (uFromScene > 3.5 && uFromScene < 4.5) ? 0.018 : 0.034;
    pos.x += sin(uTime * 0.75 + phase * 6.2831853) * driftAmp;
    pos.y += cos(uTime * 0.65 + angle * 6.2831853) * driftAmp;
    pos.z += sin(uTime * 0.55 + phase * 4.0) * 0.025;

    vec2 toParticle = pos.xy - uPointer;
    float dist = length(toParticle);
    float falloff = smoothstep(uRadius, 0.0, dist) * uPointerActive;

    vec2 pushDir = dist > 0.0001
      ? toParticle / dist
      : vec2(cos(angle * 6.2831853), sin(angle * 6.2831853));

    pos.xy += pushDir * (falloff * uPushStrength);
    pos.z += falloff * 0.28;

    float sceneAlphaFrom = getSceneAlphaMultiplier(uFromScene);
    float sceneAlphaTo = getSceneAlphaMultiplier(uToScene);
    float baseAlpha = mix(0.35, 0.9, alphaSeed) * mix(sceneAlphaFrom, sceneAlphaTo, eased);

    vEmber = clamp(falloff * 1.15, 0.0, 1.0);
    vAlpha = baseAlpha;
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

function shufflePoints(pts: Array<[number, number, number]>) {
  for (let i = pts.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pts[i];
    pts[i] = pts[j];
    pts[j] = tmp;
  }
}

function packPoints(
  pts: Array<[number, number, number]>,
  count: number
): Float32Array {
  const out = new Float32Array(count * 3);
  if (pts.length === 0) return out;
  for (let i = 0; i < count; i += 1) {
    const [x, y, z] = pts[i % pts.length];
    out[i * 3] = x + (Math.random() - 0.5) * 0.025;
    out[i * 3 + 1] = y + (Math.random() - 0.5) * 0.025;
    out[i * 3 + 2] = z + (Math.random() - 0.5) * 0.025;
  }
  return out;
}

function sampleWordmarkPositions(
  count: number,
  wordWidth: number
): Float32Array {
  const canvasWidth = 1024;
  const canvasHeight = 256;
  const offscreen = document.createElement("canvas");
  offscreen.width = canvasWidth;
  offscreen.height = canvasHeight;

  const ctx = offscreen.getContext("2d");
  const sampled: Array<[number, number, number]> = [];
  const aspectHeight = wordWidth * (canvasHeight / canvasWidth);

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
          const nx = (x / canvasWidth - 0.5) * wordWidth;
          const ny = (0.5 - pyNorm(y, canvasHeight)) * aspectHeight;
          const nz = (Math.random() - 0.5) * 0.14;
          sampled.push([nx, ny, nz]);
        }
      }
    }
  }

  shufflePoints(sampled);
  return packPoints(sampled, count);
}

function pyNorm(y: number, h: number): number {
  return y / h;
}

function sampleCrystalLatticePositions(
  count: number,
  scale: number
): Float32Array {
  const pts: Array<[number, number, number]> = [];
  const grid = 3;
  const half = scale * 0.5;
  const step = scale / (grid - 1);

  for (let ix = 0; ix < grid; ix += 1) {
    for (let iy = 0; iy < grid; iy += 1) {
      for (let iz = 0; iz < grid; iz += 1) {
        const x = -half + ix * step;
        const y = -half + iy * step;
        const z = -half + iz * step;

        for (let s = 0; s < 22; s += 1) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = 0.09 * Math.cbrt(Math.random());
          pts.push([
            x + r * Math.sin(phi) * Math.cos(theta),
            y + r * Math.sin(phi) * Math.sin(theta),
            z + r * Math.cos(phi),
          ]);
        }

        if (ix < grid - 1) {
          for (let k = 1; k < 10; k += 1) {
            pts.push([x + (k / 10) * step, y, z]);
          }
        }
        if (iy < grid - 1) {
          for (let k = 1; k < 10; k += 1) {
            pts.push([x, y + (k / 10) * step, z]);
          }
        }
        if (iz < grid - 1) {
          for (let k = 1; k < 10; k += 1) {
            pts.push([x, y, z + (k / 10) * step]);
          }
        }
      }
    }
  }

  shufflePoints(pts);
  return packPoints(pts, count);
}

function sampleGearPositions(count: number, radius: number): Float32Array {
  const pts: Array<[number, number, number]> = [];
  const teeth = 12;
  const innerRim = radius * 0.62;
  const outerRim = radius * 0.84;
  const toothTip = radius * 1.04;
  const hubRadius = radius * 0.24;

  for (let i = 0; i < count; i += 1) {
    const rChoice = Math.random();
    let x = 0;
    let y = 0;
    const z = (Math.random() - 0.5) * 0.26;

    if (rChoice < 0.45) {
      const a = Math.random() * Math.PI * 2;
      const r = THREE.MathUtils.lerp(innerRim, outerRim, Math.random());
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
    } else if (rChoice < 0.78) {
      const toothIdx = Math.floor(Math.random() * teeth);
      const centerAngle = (toothIdx / teeth) * Math.PI * 2;
      const halfSpan = ((Math.PI * 2) / teeth) * 0.24;
      const a = centerAngle + (Math.random() * 2 - 1) * halfSpan;
      const r = THREE.MathUtils.lerp(outerRim, toothTip, Math.random());
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
    } else if (rChoice < 0.9) {
      const a = Math.random() * Math.PI * 2;
      const r = THREE.MathUtils.lerp(hubRadius * 0.55, hubRadius, Math.random());
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
    } else {
      const spokeIdx = Math.floor(Math.random() * 6);
      const a = (spokeIdx / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
      const r = THREE.MathUtils.lerp(hubRadius, innerRim, Math.random());
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
    }

    pts.push([x, y, z]);
  }

  shufflePoints(pts);
  return packPoints(pts, count);
}

function sampleIngotPositions(count: number, scale: number): Float32Array {
  const pts: Array<[number, number, number]> = [];
  const halfLen = scale * 1.15;
  const baseHalfW = scale * 0.48;
  const topHalfW = scale * 0.34;
  const halfH = scale * 0.3;

  const euler = new THREE.Euler(0.38, -0.42, 0.06);
  const vec = new THREE.Vector3();

  for (let i = 0; i < count; i += 1) {
    const faceChoice = Math.random();
    const u = Math.random() * 2 - 1;
    const v = Math.random() * 2 - 1;

    if (faceChoice < 0.35) {
      vec.set(u * (halfLen * 0.86), halfH, v * topHalfW);
    } else if (faceChoice < 0.58) {
      vec.set(u * halfLen, -halfH, v * baseHalfW);
    } else if (faceChoice < 0.84) {
      const side = Math.random() < 0.5 ? 1 : -1;
      const yT = Math.random();
      const y = THREE.MathUtils.lerp(-halfH, halfH, yT);
      const halfW = THREE.MathUtils.lerp(baseHalfW, topHalfW, yT);
      const halfL = THREE.MathUtils.lerp(halfLen, halfLen * 0.86, yT);
      vec.set(u * halfL, y, side * halfW);
    } else {
      const end = Math.random() < 0.5 ? 1 : -1;
      const yT = Math.random();
      const y = THREE.MathUtils.lerp(-halfH, halfH, yT);
      const halfW = THREE.MathUtils.lerp(baseHalfW, topHalfW, yT);
      const halfL = THREE.MathUtils.lerp(halfLen, halfLen * 0.86, yT);
      vec.set(end * halfL, y, v * halfW);
    }

    vec.applyEuler(euler);
    pts.push([vec.x, vec.y, vec.z]);
  }

  shufflePoints(pts);
  return packPoints(pts, count);
}

function buildSeeds(count: number): Float32Array {
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    seeds[i * 3] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = Math.random();
  }
  return seeds;
}

export interface ParticleCanvasProps {
  sceneIndex?: number;
  morph?: number;
  showStats?: boolean;
  onError?: () => void;
}

export default function ParticleCanvas({
  sceneIndex = 0,
  morph = 0,
  showStats = true,
  onError,
}: ParticleCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scenePropRef = useRef<number>(sceneIndex);
  const morphPropRef = useRef<number>(morph);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    scenePropRef.current = sceneIndex;
  }, [sceneIndex]);

  useEffect(() => {
    morphPropRef.current = morph;
  }, [morph]);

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
    } catch {
      onErrorRef.current?.();
      return;
    }

    function handleContextLost(event: Event) {
      event.preventDefault();
      onErrorRef.current?.();
    }
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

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
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = isNarrow ? 9.5 : 7.5;

    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const visibleHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
    const visibleWidth = visibleHeight * camera.aspect;
    const wordWidth = visibleWidth * (isNarrow ? 0.88 : 0.72);
    const shapeScale = isNarrow ? 1.55 : 2.1;

    const wordPositions = sampleWordmarkPositions(baseCount, wordWidth);
    const latticePositions = sampleCrystalLatticePositions(
      baseCount,
      shapeScale
    );
    const gearPositions = sampleGearPositions(baseCount, shapeScale * 0.78);
    const ingotPositions = sampleIngotPositions(baseCount, shapeScale * 0.82);
    const seeds = buildSeeds(baseCount);

    const geometry = new THREE.BufferGeometry();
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
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
    geometry.setDrawRange(0, activeCount);

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uPointSize: { value: isNarrow ? 15.0 : 19.0 },
      uFromScene: { value: 0 },
      uToScene: { value: 1 },
      uMorph: { value: 0 },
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
    let prevFrameNow = performance.now();
    let fpsFrames = 0;
    let fpsWindowStart = performance.now();
    let perfSamples = 0;
    let perfDurationSum = 0;
    let smoothSceneProgress = scenePropRef.current + morphPropRef.current;

    function renderFrame(now: number) {
      if (paused || !renderer) return;

      const frameMs = Math.min(now - prevFrameNow, 100);
      prevFrameNow = now;

      if (!hasReducedParticles) {
        perfDurationSum += frameMs;
        perfSamples += 1;
        if (perfSamples >= 60) {
          const avgFrameMs = perfDurationSum / perfSamples;
          if (avgFrameMs > 22) {
            hasReducedParticles = true;
            activeCount = Math.floor(baseCount * 0.6);
            geometry.setDrawRange(0, activeCount);
          }
          perfDurationSum = 0;
          perfSamples = 0;
        }
      }

      const elapsed = (now - startTime) * 0.001;
      uniforms.uTime.value = elapsed;

      const targetProgress = Math.min(
        5,
        Math.max(0, scenePropRef.current + morphPropRef.current)
      );
      smoothSceneProgress = THREE.MathUtils.lerp(
        smoothSceneProgress,
        targetProgress,
        0.14
      );
      const fromScene = Math.min(5, Math.floor(smoothSceneProgress));
      const toScene = Math.min(5, fromScene + 1);
      const morphVal =
        fromScene === 5 ? 0 : smoothSceneProgress - Math.floor(smoothSceneProgress);

      uniforms.uFromScene.value = fromScene;
      uniforms.uToScene.value = toScene;
      uniforms.uMorph.value = morphVal;

      const useWander =
        !hasManualPointer ||
        (!isTouchActive && now - lastInteractionTime > 4500);

      if (useWander) {
        const wanderX = Math.sin(elapsed * 0.52) * (wordWidth * 0.34);
        const wanderY = Math.sin(elapsed * 0.85) * 0.36;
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
          count: activeCount,
          reduced: hasReducedParticles,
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
        prevFrameNow = performance.now();
        fpsFrames = 0;
        fpsWindowStart = performance.now();
        perfSamples = 0;
        perfDurationSum = 0;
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
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );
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
      {showStats ? (
        <div className="pointer-events-none fixed bottom-3 right-3 z-40 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-[12px] text-[var(--color-text)]">
          {stats.fps} FPS · {stats.count.toLocaleString()} PTS
          {stats.reduced ? " (60%)" : ""}
        </div>
      ) : null}
    </>
  );
}
