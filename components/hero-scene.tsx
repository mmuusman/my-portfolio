"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
  WireframeGeometry,
} from "three";

/**
 * "AI core": a glowing network sphere that stands for the connected layers of a
 * full-stack AI product (interface, API, data, model). It reacts to the pointer,
 * pauses when off screen or when the tab is hidden, and renders a single still
 * frame when the visitor prefers reduced motion. If WebGL is unavailable the
 * component renders nothing and the CSS rings around the photo remain.
 */
export default function HeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: !small, powerPreference: "low-power" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 2));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(canvas);

    const scene = new Scene();
    const camera = new PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.z = 11;

    const tilt = new Group(); // pointer-driven
    const spin = new Group(); // idle rotation
    tilt.add(spin);
    scene.add(tilt);

    // Soft round sprite for nodes and particles
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const ctx = sprite.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.35, "rgba(255,255,255,0.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }
    const spriteTexture = new CanvasTexture(sprite);

    const disposables: { dispose: () => void }[] = [spriteTexture];
    const track = <T extends { dispose: () => void }>(item: T) => {
      disposables.push(item);
      return item;
    };

    // Network sphere: wireframe + nodes
    const ico = track(new IcosahedronGeometry(3.1, small ? 1 : 2));
    const wireGeometry = track(new WireframeGeometry(ico));
    const wire = new LineSegments(wireGeometry, track(new LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.2, blending: AdditiveBlending, depthWrite: false })));
    spin.add(wire);

    const positions = ico.getAttribute("position");
    const seen = new Map<string, number>();
    const unique: number[] = [];
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const key = `${x.toFixed(3)}|${y.toFixed(3)}|${z.toFixed(3)}`;
      if (!seen.has(key)) {
        seen.set(key, unique.length / 3);
        unique.push(x, y, z);
      }
    }
    const nodeGeometry = track(new BufferGeometry());
    nodeGeometry.setAttribute("position", new Float32BufferAttribute(unique, 3));
    const nodes = new Points(nodeGeometry, track(new PointsMaterial({ size: 0.16, map: spriteTexture, color: 0x67e8f9, transparent: true, opacity: 0.9, depthWrite: false, blending: AdditiveBlending })));
    spin.add(nodes);

    // Brighter "active" nodes that pulse (every 6th vertex)
    const active: number[] = [];
    for (let i = 0; i < unique.length / 3; i += 6) active.push(unique[i * 3], unique[i * 3 + 1], unique[i * 3 + 2]);
    const activeGeometry = track(new BufferGeometry());
    activeGeometry.setAttribute("position", new Float32BufferAttribute(active, 3));
    const activeMaterial = track(new PointsMaterial({ size: 0.42, map: spriteTexture, color: 0x5eead4, transparent: true, opacity: 0.85, depthWrite: false, blending: AdditiveBlending }));
    spin.add(new Points(activeGeometry, activeMaterial));

    // Orbit rings with a satellite each (the layers around the core)
    const ringSpecs = [
      { r: 3.9, tiltX: 1.25, tiltZ: 0.2, color: 0x22d3ee, speed: 0.5 },
      { r: 4.4, tiltX: 0.55, tiltZ: -0.7, color: 0x60a5fa, speed: -0.38 },
      { r: 4.9, tiltX: 1.5, tiltZ: 1.0, color: 0x5eead4, speed: 0.28 },
    ];
    const satellites: { points: Points; speed: number; r: number; phase: number }[] = [];
    ringSpecs.forEach((spec, index) => {
      const holder = new Group();
      holder.rotation.x = spec.tiltX;
      holder.rotation.z = spec.tiltZ;
      const ringPoints: number[] = [];
      const segments = 160;
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        ringPoints.push(Math.cos(a) * spec.r, Math.sin(a) * spec.r, 0);
      }
      const ringGeometry = track(new BufferGeometry());
      ringGeometry.setAttribute("position", new BufferAttribute(new Float32Array(ringPoints), 3));
      holder.add(new LineLoop(ringGeometry, track(new LineBasicMaterial({ color: spec.color, transparent: true, opacity: 0.28, blending: AdditiveBlending, depthWrite: false }))));

      const satGeometry = track(new BufferGeometry());
      satGeometry.setAttribute("position", new BufferAttribute(new Float32Array([spec.r, 0, 0]), 3));
      const sat = new Points(satGeometry, track(new PointsMaterial({ size: 0.5, map: spriteTexture, color: new Color(spec.color), transparent: true, depthWrite: false, blending: AdditiveBlending })));
      holder.add(sat);
      satellites.push({ points: sat, speed: spec.speed, r: spec.r, phase: index * 2.1 });
      spin.add(holder);
    });

    // Ambient particles
    const particleCount = small ? 220 : 480;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 5.4 + Math.random() * 4.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const particleGeometry = track(new BufferGeometry());
    particleGeometry.setAttribute("position", new BufferAttribute(particlePositions, 3));
    const particles = new Points(particleGeometry, track(new PointsMaterial({ size: 0.11, map: spriteTexture, color: 0x93c5fd, transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending })));
    scene.add(particles);

    // Sizing
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (reduceMotion) renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    // Pointer
    const pointer = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reduceMotion) window.addEventListener("pointermove", onPointer, { passive: true });

    // Loop
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;
    let onScreen = true;
    let tabVisible = !document.hidden;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // Cap at ~60 fps so 120/144 Hz displays do not double the GPU work.
      if (now - last < 15) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      spin.rotation.y += dt * 0.16;
      spin.rotation.x = Math.sin(elapsed * 0.25) * 0.12;
      tilt.rotation.x += (pointer.y * 0.35 - tilt.rotation.x) * 0.06;
      tilt.rotation.y += (pointer.x * 0.5 - tilt.rotation.y) * 0.06;
      particles.rotation.y -= dt * 0.03;
      activeMaterial.opacity = 0.55 + Math.sin(elapsed * 2.2) * 0.3;
      activeMaterial.size = 0.38 + Math.sin(elapsed * 2.2) * 0.07;
      satellites.forEach((s) => {
        const a = elapsed * s.speed + s.phase;
        const attr = s.points.geometry.getAttribute("position") as BufferAttribute;
        attr.setXYZ(0, Math.cos(a) * s.r, Math.sin(a) * s.r, 0);
        attr.needsUpdate = true;
      });
      renderer.render(scene, camera);
    };
    const sync = () => {
      const shouldRun = onScreen && tabVisible && !reduceMotion;
      if (shouldRun && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!shouldRun && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    intersection.observe(host);
    const onVisibility = () => {
      tabVisible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);
    if (reduceMotion) renderer.render(scene, camera);
    else sync();

    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}
