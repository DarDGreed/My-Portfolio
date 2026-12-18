import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface SkillNodeMeta {
  id: string;
  label: string;
  accent: string;
  count: number;
}

interface SkillsOrbitCanvasProps {
  nodes: SkillNodeMeta[];
  activeId: string;
  onSelect: (id: string) => void;
}

export default function SkillsOrbitCanvas({ nodes, activeId, onSelect }: SkillsOrbitCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const activeIdRef = useRef(activeId);
  const onSelectRef = useRef(onSelect);
  activeIdRef.current = activeId;
  onSelectRef.current = onSelect;

  useEffect(() => {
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

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 220;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(38, initialAspect, 0.1, 100);
    const updateCameraDistance = (aspect: number) => {
      const z = aspect < 1.7 ? 8.4 : aspect < 2.2 ? 7.2 : 6.4;
      const y = aspect < 1.7 ? 2.85 : 2.35;
      camera.position.set(0, y, z);
      camera.lookAt(0, 0, 0);
    };
    updateCameraDistance(initialAspect);

    // Lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe4e4e7, 1.4));
    const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight.position.set(4, 6, 4);
    scene.add(dirLight);

    const orbitSystem = new THREE.Group();
    scene.add(orbitSystem);

    // Central core polyhedron
    const coreGeo = new THREE.OctahedronGeometry(0.46, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x18181b,
      metalness: 0.45,
      roughness: 0.25,
      clearcoat: 0.8,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    orbitSystem.add(coreMesh);

    // Main orbital track ring
    const orbitRadius = 2.45;
    const trackPoints: THREE.Vector3[] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      trackPoints.push(new THREE.Vector3(Math.cos(a) * orbitRadius, 0, Math.sin(a) * orbitRadius));
    }
    const trackGeo = new THREE.BufferGeometry().setFromPoints(trackPoints);
    const trackMat = new THREE.LineBasicMaterial({
      color: 0xd4d4d8,
      transparent: true,
      opacity: 0.75,
    });
    const trackLine = new THREE.LineLoop(trackGeo, trackMat);
    orbitSystem.add(trackLine);

    // Build clickable domain nodes
    const disposables: { dispose: () => void }[] = [coreGeo, coreMat, trackGeo, trackMat];
    const clickableMeshes: THREE.Mesh[] = [];
    const nodeEntries: {
      id: string;
      label: string;
      angle: number;
      group: THREE.Group;
      mesh: THREE.Mesh;
      halo: THREE.Mesh;
      material: THREE.MeshPhysicalMaterial;
      haloMat: THREE.MeshBasicMaterial;
    }[] = [];

    const nodeGeo = new THREE.IcosahedronGeometry(0.38, 1);
    const haloGeo = new THREE.TorusGeometry(0.58, 0.018, 12, 64);
    disposables.push(nodeGeo, haloGeo);

    nodes.forEach((n, idx) => {
      const angle = (idx / nodes.length) * Math.PI * 2;
      const x = Math.cos(angle) * orbitRadius;
      const z = Math.sin(angle) * orbitRadius;

      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(x, 0, z);

      const accentColor = new THREE.Color(n.accent);
      const mat = new THREE.MeshPhysicalMaterial({
        color: accentColor,
        metalness: 0.3,
        roughness: 0.22,
        clearcoat: 0.9,
        flatShading: true,
        emissive: accentColor,
        emissiveIntensity: 0.12,
      });

      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.userData = { nodeId: n.id, label: n.label };
      nodeGroup.add(mesh);
      clickableMeshes.push(mesh);

      const haloMat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.35,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI / 2;
      nodeGroup.add(halo);

      // Spoke line connecting center to node
      const spokeGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(x, 0, z),
      ]);
      const spokeMat = new THREE.LineBasicMaterial({
        color: 0xe4e4e7,
        transparent: true,
        opacity: 0.65,
      });
      const spoke = new THREE.Line(spokeGeo, spokeMat);
      orbitSystem.add(spoke);

      disposables.push(mat, haloMat, spokeGeo, spokeMat);
      orbitSystem.add(nodeGroup);

      nodeEntries.push({
        id: n.id,
        label: n.label,
        angle,
        group: nodeGroup,
        mesh,
        halo,
        material: mat,
        haloMat,
      });
    });

    // Interaction via Raycaster
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(99, 99);
    let hoveredId: string | null = null;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
    };

    const onPointerLeave = () => {
      pointer.set(99, 99);
      if (hoveredId !== null) {
        hoveredId = null;
        setHoveredLabel(null);
      }
    };

    const onClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.nodeId as string | undefined;
        if (hitId) {
          onSelectRef.current(hitId);
        }
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("click", onClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        const aspect = w / h;
        camera.aspect = aspect;
        updateCameraDistance(aspect);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let currentOrbitY = 0;
    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = () => {
      timer.update();
      const delta = Math.min(timer.getDelta(), 0.1);
      const elapsed = timer.getElapsed();

      // Hover raycasting
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const nextHoveredId = hits.length > 0 ? (hits[0].object.userData.nodeId as string) : null;
      if (nextHoveredId !== hoveredId) {
        hoveredId = nextHoveredId;
        setHoveredLabel(hits.length > 0 ? (hits[0].object.userData.label as string) : null);
      }

      // Compute target orbit rotation so active node faces front (+Z -> angle = PI/2)
      const activeEntry = nodeEntries.find((n) => n.id === activeIdRef.current) || nodeEntries[0];
      const desiredY = activeEntry.angle - Math.PI / 2;

      // Shortest angular delta
      let diff = ((desiredY - currentOrbitY + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      currentOrbitY += diff * Math.min(1, delta * 5.2);

      orbitSystem.rotation.y = currentOrbitY + (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.08);

      if (!prefersReducedMotion) {
        coreMesh.rotation.y += delta * 0.6;
        coreMesh.rotation.x += delta * 0.35;
      }

      nodeEntries.forEach((entry, i) => {
        const isActive = entry.id === activeIdRef.current;
        const isHovered = entry.id === hoveredId;

        const targetScale = isActive ? 1.28 : isHovered ? 1.15 : 0.88;
        const curScale = entry.mesh.scale.x;
        const nextScale = curScale + (targetScale - curScale) * Math.min(1, delta * 8);
        entry.mesh.scale.setScalar(nextScale);

        entry.material.emissiveIntensity +=
          ((isActive ? 0.35 : isHovered ? 0.24 : 0.08) - entry.material.emissiveIntensity) *
          Math.min(1, delta * 8);

        const targetHaloScale = isActive ? 1.32 : isHovered ? 1.18 : 0.85;
        entry.halo.scale.setScalar(
          entry.halo.scale.x + (targetHaloScale - entry.halo.scale.x) * Math.min(1, delta * 8)
        );
        entry.haloMat.opacity +=
          ((isActive ? 0.85 : isHovered ? 0.55 : 0.18) - entry.haloMat.opacity) * Math.min(1, delta * 8);

        if (!prefersReducedMotion) {
          entry.mesh.rotation.y += delta * (isActive ? 1.1 : 0.45);
          entry.mesh.rotation.x += delta * 0.25;
          entry.group.position.y = Math.sin(elapsed * 1.8 + i * 1.4) * 0.12;
        }
      });

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      timer.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("click", onClick);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [nodes]);

  const activeNode = nodes.find((n) => n.id === activeId) || nodes[0];

  return (
    <div className="relative w-full h-[185px] sm:h-[215px] rounded-2xl border border-[#E5E5E2] bg-white/65 backdrop-blur-md overflow-hidden mb-5 sm:mb-6 shadow-2xs select-none">
      {/* Subtle top-left status label */}
      <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 z-10 flex items-center gap-2 min-w-0">
        <span
          className="w-2 h-2 rounded-full transition-colors duration-300 shrink-0"
          style={{ backgroundColor: activeNode.accent }}
        />
        <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase truncate">
          3D Constellation · {hoveredLabel ? `Select: ${hoveredLabel}` : activeNode.label}
        </span>
      </div>

      {/* Hint badge */}
      <div className="pointer-events-none absolute bottom-2.5 right-3.5 z-10 text-[9px] sm:text-[10px] font-mono text-zinc-400">
        <span className="sm:hidden">TAP ANY NODE</span>
        <span className="hidden sm:inline">CLICK ANY NODE TO SWITCH</span>
      </div>

      {/* WebGL mount */}
      <div
        ref={containerRef}
        className={`w-full h-full ${hoveredLabel ? "cursor-pointer" : "cursor-default"}`}
      />
    </div>
  );
}
