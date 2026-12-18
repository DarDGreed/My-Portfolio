import { useEffect, useRef } from "react";
import * as THREE from "three";

interface AmbientCanvasProps {
  enabled?: boolean;
}

export default function AmbientCanvas({ enabled = true }: AmbientCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 14);

    // Master group for parallax + scroll transforms
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Subtle architectural floating particles with soft circular shader
    const particleCount = 130;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    const palette = [
      new THREE.Color("#18181b"), // zinc-900
      new THREE.Color("#71717a"), // zinc-500
      new THREE.Color("#6366f1"), // indigo-500
      new THREE.Color("#10b981"), // emerald-500
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 26;
      positions[i3 + 1] = (Math.random() - 0.5) * 22;
      positions[i3 + 2] = (Math.random() - 0.5) * 14 - 2;

      const color =
        i % 7 === 0 ? palette[2] : i % 13 === 0 ? palette[3] : i % 2 === 0 ? palette[0] : palette[1];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] = Math.random() * 4.5 + 2.0;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    particleGeometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const particleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          vec3 pos = position;
          pos.y += sin(uTime * 0.45 + aPhase) * 0.25;
          pos.x += cos(uTime * 0.32 + aPhase * 0.8) * 0.18;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio * (14.0 / -mvPosition.z);

          // Fade gracefully with depth
          vAlpha = smoothstep(-22.0, -6.0, mvPosition.z) * 0.32;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float strength = smoothstep(0.5, 0.15, dist);
          gl_FragColor = vec4(vColor, strength * vAlpha);
        }
      `,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    worldGroup.add(particles);

    // 2. Architectural wireframe orbital rings in the background
    const ringObjects: { line: THREE.LineLoop; speedX: number; speedY: number; speedZ: number }[] = [];
    const ringConfigs = [
      { radius: 7.5, color: 0xd4d4d8, opacity: 0.32, pos: [6.2, 2.2, -5.5] as [number, number, number], rot: [0.6, 0.3, 0.2] as [number, number, number], speeds: [0.04, 0.07, 0.02] },
      { radius: 5.2, color: 0xa5b4fc, opacity: 0.28, pos: [-6.8, -2.5, -4.5] as [number, number, number], rot: [1.1, -0.4, 0.5] as [number, number, number], speeds: [-0.05, 0.06, -0.03] },
      { radius: 10.5, color: 0xe4e4e7, opacity: 0.24, pos: [0.5, -0.8, -8.5] as [number, number, number], rot: [0.25, 0.8, -0.2] as [number, number, number], speeds: [0.02, -0.03, 0.015] },
    ];

    const disposables: { geometry: THREE.BufferGeometry; material: THREE.Material }[] = [
      { geometry: particleGeometry, material: particleMaterial },
    ];

    ringConfigs.forEach((cfg) => {
      const segments = 96;
      const ringPts: THREE.Vector3[] = [];
      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(theta) * cfg.radius, Math.sin(theta) * cfg.radius, 0));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(ringPts);
      const mat = new THREE.LineBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const line = new THREE.LineLoop(geo, mat);
      line.position.set(...cfg.pos);
      line.rotation.set(...cfg.rot);
      worldGroup.add(line);
      ringObjects.push({
        line,
        speedX: cfg.speeds[0],
        speedY: cfg.speeds[1],
        speedZ: cfg.speeds[2],
      });
      disposables.push({ geometry: geo, material: mat });
    });

    // Pointer & Scroll state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollTarget = 0;
    let scrollCurrent = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollTarget = window.scrollY / maxScroll;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      particleMaterial.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = () => {
      timer.update();
      const delta = Math.min(timer.getDelta(), 0.1);
      const elapsed = timer.getElapsed();

      if (!prefersReducedMotion) {
        particleMaterial.uniforms.uTime.value = elapsed;

        // Smooth pointer parallax
        pointer.x += (pointer.targetX - pointer.x) * Math.min(1, delta * 3.5);
        pointer.y += (pointer.targetY - pointer.y) * Math.min(1, delta * 3.5);

        // Smooth scroll parallax
        scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, delta * 4.0);

        worldGroup.rotation.y = pointer.x * 0.12 + scrollCurrent * 0.35;
        worldGroup.rotation.x = -pointer.y * 0.08 + scrollCurrent * 0.18;
        worldGroup.position.y = scrollCurrent * 2.2;

        for (const r of ringObjects) {
          r.line.rotation.x += r.speedX * delta;
          r.line.rotation.y += r.speedY * delta;
          r.line.rotation.z += r.speedZ * delta;
        }
      }

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      timer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);

      disposables.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    />
  );
}
