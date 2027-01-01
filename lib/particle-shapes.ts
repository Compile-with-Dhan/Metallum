import * as THREE from "three";

export function shufflePoints(pts: Array<[number, number, number]>) {
  for (let i = pts.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pts[i];
    pts[i] = pts[j];
    pts[j] = tmp;
  }
}

export function packPoints(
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

export function sampleWordmarkPositions(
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
          const ny = (0.5 - y / canvasHeight) * aspectHeight;
          const nz = (Math.random() - 0.5) * 0.14;
          sampled.push([nx, ny, nz]);
        }
      }
    }
  }

  shufflePoints(sampled);
  return packPoints(sampled, count);
}

export function sampleCrystalLatticePositions(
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

export function sampleGearPositions(count: number, radius: number): Float32Array {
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

export function sampleIngotPositions(
  count: number,
  scale: number
): Float32Array {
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

export function sampleRingPositions(count: number, scale: number): Float32Array {
  const pts: Array<[number, number, number]> = [];
  const majorR = scale * 0.78;
  const minorR = scale * 0.2;

  for (let i = 0; i < count; i += 1) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    const rTube = minorR * Math.sqrt(Math.random());
    const ringRadius = majorR + rTube * Math.cos(v);
    const x = ringRadius * Math.cos(u);
    const y = ringRadius * Math.sin(u);
    const z = rTube * Math.sin(v);
    pts.push([x, y, z]);
  }

  shufflePoints(pts);
  return packPoints(pts, count);
}

export function sampleCloudPositions(
  count: number,
  scale: number
): Float32Array {
  const pts: Array<[number, number, number]> = [];
  const maxR = scale * 1.15;

  for (let i = 0; i < count; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = maxR * (0.28 + 0.72 * Math.cbrt(Math.random()));
    pts.push([
      r * Math.sin(phi) * Math.cos(theta) * 1.35,
      r * Math.cos(phi) * 0.82,
      r * Math.sin(phi) * Math.sin(theta) * 0.85,
    ]);
  }

  shufflePoints(pts);
  return packPoints(pts, count);
}

export function buildSeeds(count: number): Float32Array {
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    seeds[i * 3] = Math.random();
    seeds[i * 3 + 1] = Math.random();
    seeds[i * 3 + 2] = Math.random();
  }
  return seeds;
}
