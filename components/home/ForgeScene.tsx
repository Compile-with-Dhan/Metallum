"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ForgeScene({ onError }: { onError?: () => void }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const small = window.innerWidth < 1024;

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      onError?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.6));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();

    // Fixed dark background
    const back = 0x060b10;
    scene.background = new THREE.Color(back);
    scene.fog = new THREE.Fog(back, 11, 24);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);

    // Studio lighting
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0x0b1117);

    const plane = new THREE.PlaneGeometry(1, 1);

    const stripMats = [0xffffff, 0x9fd4e8, 0x4169e1].map(
      (color) =>
        new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
        })
    );

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;

      const strip = new THREE.Mesh(plane, stripMats[i % 3]);

      strip.position.set(
        Math.cos(a) * 10,
        Math.sin(a) * 10,
        3 + (i % 4) * 2
      );

      strip.scale.set(1.2 + (i % 3), 3, 1);
      strip.lookAt(0, 0, 0);

      studio.add(strip);
    }

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(studio, 0.02);

    scene.environment = env.texture;

    const steel = new THREE.MeshStandardMaterial({
      color: 0xb8c8d4,
      metalness: 1,
      roughness: 0.16,
    });

    const dim = new THREE.MeshStandardMaterial({
      color: 0x5d7484,
      metalness: 1,
      roughness: 0.24,
    });

    const geometries: THREE.BufferGeometry[] = [];
    const vortex = new THREE.Group();

    scene.add(vortex);

    const blade = new THREE.ConeGeometry(0.5, 1, 4);
    blade.translate(0, 0.5, 0);

    geometries.push(blade);

    function crown(
      count: number,
      radius: number,
      length: number,
      width: number,
      z: number,
      lean: number,
      material: THREE.Material
    ) {
      const mesh = new THREE.InstancedMesh(blade, material, count);
      const dummy = new THREE.Object3D();

      dummy.rotation.order = "ZYX";

      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const vary = 0.8 + 0.35 * Math.abs(Math.sin(i * 2.3));

        dummy.position.set(
          -Math.sin(a) * radius,
          Math.cos(a) * radius,
          (i % 3) * 0.12
        );

        dummy.rotation.set(0.45, 0.5, a + lean);
        dummy.scale.set(width, length * vary, width * 0.25);

        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.position.z = z;
      vortex.add(mesh);

      return mesh;
    }

    const crowns = [
      crown(48, 0.15, 0.8, 0.12, -4.2, 0.9, steel),
      crown(72, 0.7, 0.8, 0.14, -3.6, 0.7, dim),
      crown(120, 2.2, 1.9, 0.2, -2, 0.45, steel),
      crown(96, 2.6, 2.3, 0.24, -3, 0.65, dim),
      crown(90, 4.8, 2.6, 0.34, -2.6, 0.9, dim),
      crown(70, 7, 3.2, 0.5, -1.8, 1.05, steel),
    ];

    function torus(
      radius: number,
      tube: number,
      arc: number,
      z: number,
      material: THREE.Material
    ) {
      const geometry = new THREE.TorusGeometry(
        radius,
        tube,
        16,
        180,
        arc
      );

      geometries.push(geometry);

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.z = z;

      vortex.add(mesh);

      return mesh;
    }

    const bands = [
      torus(1.55, 0.2, Math.PI * 2, -1.4, steel),
      torus(2.15, 0.24, Math.PI * 2, -1.1, dim),
    ];

    bands.forEach((band) => (band.scale.z = 0.35));

    const arcs = Array.from({ length: 22 }, (_, i) => {
      const mesh = torus(
        5 + (i % 11) * 0.45,
        0.025 + (i % 4) * 0.025,
        Math.PI * (0.5 + (i % 3) * 0.3),
        -3 + (i % 7) * 0.5,
        i % 2 ? steel : dim
      );

      mesh.rotation.z = i * 0.9;

      return mesh;
    });

    function resize() {
      const { clientWidth: w, clientHeight: h } = host!;

      if (!w || !h) return;

      renderer.setSize(w, h);

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      vortex.scale.setScalar(
        Math.max(0.72, Math.min(1.2, camera.aspect / 1.6))
      );
    }

    resize();

    window.addEventListener("resize", resize);

    const mouse = { x: 0, y: 0 };

    function move(e: PointerEvent) {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    }

    window.addEventListener("pointermove", move, { passive: true });

    renderer.setAnimationLoop((now) => {
      const t = now / 1000;
      const scroll = window.scrollY * 0.0008;

      crowns.forEach((ring, i) => {
        ring.rotation.z =
          (i % 2 ? -1 : 1) *
          (t * (0.16 - i * 0.022) + scroll);
      });

      arcs.forEach((arc, i) => {
        arc.rotation.z =
          i * 0.9 + t * (0.03 + (i % 5) * 0.012) + scroll;
      });

      camera.position.set(
        mouse.x * 1.8,
        -mouse.y * 1.2,
        9 - Math.min(2.5, scroll)
      );

      camera.lookAt(0, 0, -2);

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);

      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);

      [...geometries, plane].forEach((g) => g.dispose());

      [steel, dim, ...stripMats].forEach((m) => m.dispose());

      env.dispose();
      pmrem.dispose();
      renderer.dispose();

      renderer.domElement.remove();
    };
  }, [onError]);

  return (
    <div ref={hostRef} className="absolute inset-0">
      {/* Fixed dark overlay */}
      <div className="absolute inset-0 bg-black/40" />
    </div>
  );
}