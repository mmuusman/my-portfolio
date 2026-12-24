"use client";

import { useEffect, useRef, useState } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
} from "three";

type Props = {
  text: string;
};

/**
 * Renders the full name in the footer as an interactive Three.js 3D layered
 * wordmark with depth planes and a glowing particle halo sampled from the
 * actual rendered letterforms. Falls back to styled serif text if WebGL is
 * unavailable.
 */
export function FooterName3D({ text }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let frame = 0;
    let renderer: WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let intersection: IntersectionObserver | null = null;
    let removeListeners: (() => void) | null = null;
    const disposables: { dispose: () => void }[] = [];

    const track = <T extends { dispose: () => void }>(item: T) => {
      disposables.push(item);
      return item;
    };

    const init = async () => {
      // Wait for the self-hosted Instrument Serif italic font so the canvas texture matches the site typography.
      if ("fonts" in document) {
        try {
          await document.fonts.ready;
        } catch {
          /* continue with fallback font metrics */
        }
      }
      if (cancelled) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 768;

      try {
        renderer = new WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch {
        if (!cancelled) setFallback(true);
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.cssText = "display:block;width:100%;height:100%";
      host.appendChild(canvas);

      const scene = new Scene();
      const camera = new PerspectiveCamera(34, 4, 0.1, 100);
      camera.position.z = 11.5;

      const root = new Group();
      scene.add(root);

      // Measure font family from computed CSS variable with graceful serif fallback.
      const fontFamily =
        getComputedStyle(document.documentElement).getPropertyValue("--font-instrument").trim() ||
        '"Instrument Serif", Georgia, serif';

      const texWidth = 2048;
      const texHeight = 360;

      // Helper to paint the full name with a crisp gradient or solid depth tint.
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const getIsDark = () => {
        const attr = document.documentElement.dataset.theme;
        if (attr === "light") return false;
        if (attr === "dark") return true;
        return mq.matches;
      };

      const paintWordCanvas = (c: HTMLCanvasElement, mode: "front" | "depth", dark: boolean) => {
        c.width = texWidth;
        c.height = texHeight;
        const ctx = c.getContext("2d");
        if (!ctx) return c;
        ctx.clearRect(0, 0, texWidth, texHeight);

        // Dynamically fit text inside canvas width with generous breathing room.
        let fontSize = 210;
        ctx.font = `italic 400 ${fontSize}px ${fontFamily}, Georgia, serif`;
        const maxWidth = texWidth * 0.92;
        const measured = ctx.measureText(text).width;
        if (measured > maxWidth) {
          fontSize = Math.floor((fontSize * maxWidth) / measured);
          ctx.font = `italic 400 ${fontSize}px ${fontFamily}, Georgia, serif`;
        }

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (mode === "front") {
          const grad = ctx.createLinearGradient(texWidth * 0.08, 0, texWidth * 0.92, texHeight);
          if (dark) {
            grad.addColorStop(0, "#5eead4");
            grad.addColorStop(0.45, "#22d3ee");
            grad.addColorStop(1, "#60a5fa");
            ctx.shadowColor = "rgba(34, 211, 238, 0.55)";
            ctx.shadowBlur = 22;
          } else {
            grad.addColorStop(0, "#0f766e");
            grad.addColorStop(0.48, "#0891b2");
            grad.addColorStop(1, "#1d4ed8");
            ctx.shadowColor = "rgba(8, 145, 178, 0.25)";
            ctx.shadowBlur = 14;
          }
          ctx.fillStyle = grad;
          ctx.fillText(text, texWidth / 2, texHeight / 2 + 8);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = dark ? "rgba(234, 242, 255, 0.42)" : "rgba(11, 18, 32, 0.14)";
          ctx.lineWidth = 1.6;
          ctx.strokeText(text, texWidth / 2, texHeight / 2 + 8);
        } else {
          const grad = ctx.createLinearGradient(texWidth * 0.08, 0, texWidth * 0.92, texHeight);
          if (dark) {
            grad.addColorStop(0, "#0f766e");
            grad.addColorStop(0.5, "#0891b2");
            grad.addColorStop(1, "#1d4ed8");
          } else {
            grad.addColorStop(0, "#99f6e4");
            grad.addColorStop(0.5, "#a5f3fc");
            grad.addColorStop(1, "#bfdbfe");
          }
          ctx.fillStyle = grad;
          ctx.fillText(text, texWidth / 2, texHeight / 2 + 8);
        }
        return c;
      };

      const initialDark = getIsDark();
      const frontCanvas = paintWordCanvas(document.createElement("canvas"), "front", initialDark);
      const depthCanvas = paintWordCanvas(document.createElement("canvas"), "depth", initialDark);

      const frontTex = track(new CanvasTexture(frontCanvas));
      frontTex.minFilter = LinearFilter;
      frontTex.magFilter = LinearFilter;

      const depthTex = track(new CanvasTexture(depthCanvas));
      depthTex.minFilter = LinearFilter;
      depthTex.magFilter = LinearFilter;

      // Plane world dimensions matching texture aspect ratio
      const worldWidth = 16;
      const worldHeight = worldWidth * (texHeight / texWidth);
      const planeGeo = track(new PlaneGeometry(worldWidth, worldHeight));

      // Extruded multi-layer depth stack along Z for genuine 3D parallax thickness
      const depthLayers = small ? 5 : 8;
      for (let i = depthLayers; i >= 1; i--) {
        const mat = track(
          new MeshBasicMaterial({
            map: depthTex,
            transparent: true,
            opacity: Math.max(0.06, 0.34 - i * 0.032),
            depthWrite: false,
          }),
        );
        const layer = new Mesh(planeGeo, mat);
        layer.position.z = -i * 0.085;
        root.add(layer);
      }

      // Luminous front face
      const frontMat = track(
        new MeshBasicMaterial({
          map: frontTex,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        }),
      );
      const frontMesh = new Mesh(planeGeo, frontMat);
      frontMesh.position.z = 0.02;
      root.add(frontMesh);

      // Soft round sprite for 3D particles
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = 64;
      const sctx = sprite.getContext("2d");
      if (sctx) {
        const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.35, "rgba(103,232,249,0.6)");
        g.addColorStop(1, "rgba(34,211,238,0)");
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);
      }
      const spriteTex = track(new CanvasTexture(sprite));

      // Sample letterform pixels from frontCanvas to build a 3D glowing particle halo
      const sampleCanvas = document.createElement("canvas");
      const sw = 320;
      const sh = 56;
      sampleCanvas.width = sw;
      sampleCanvas.height = sh;
      const sampleCtx = sampleCanvas.getContext("2d");
      const positions: number[] = [];
      const basePositions: number[] = [];
      const phases: number[] = [];
      if (sampleCtx) {
        sampleCtx.drawImage(frontCanvas, 0, 0, sw, sh);
        const data = sampleCtx.getImageData(0, 0, sw, sh).data;
        const step = small ? 3 : 2;
        for (let y = 0; y < sh; y += step) {
          for (let x = 0; x < sw; x += step) {
            const alpha = data[(y * sw + x) * 4 + 3];
            if (alpha > 130 && Math.random() < (small ? 0.45 : 0.6)) {
              const wx = (x / sw - 0.5) * worldWidth;
              const wy = (0.5 - y / sh) * worldHeight;
              const wz = (Math.random() - 0.3) * 0.9;
              positions.push(wx, wy, wz);
              basePositions.push(wx, wy, wz);
              phases.push(Math.random() * Math.PI * 2);
            }
          }
        }
      }

      // Add a handful of ambient floating particles around the wordmark
      const dustCount = small ? 45 : 95;
      for (let i = 0; i < dustCount; i++) {
        const wx = (Math.random() - 0.5) * worldWidth * 1.15;
        const wy = (Math.random() - 0.5) * worldHeight * 1.8;
        const wz = (Math.random() - 0.5) * 3.2;
        positions.push(wx, wy, wz);
        basePositions.push(wx, wy, wz);
        phases.push(Math.random() * Math.PI * 2);
      }

      const particleGeo = track(new BufferGeometry());
      const posAttr = new Float32BufferAttribute(positions, 3);
      particleGeo.setAttribute("position", posAttr);

      const particleMat = track(
        new PointsMaterial({
          size: small ? 0.14 : 0.125,
          map: spriteTex,
          color: initialDark ? 0x67e8f9 : 0x0891b2,
          transparent: true,
          opacity: initialDark ? 0.72 : 0.5,
          depthWrite: false,
          blending: initialDark ? AdditiveBlending : NormalBlending,
        }),
      );
      const particles = new Points(particleGeo, particleMat);
      root.add(particles);

      const applyTheme = () => {
        const dark = getIsDark();
        paintWordCanvas(frontCanvas, "front", dark);
        paintWordCanvas(depthCanvas, "depth", dark);
        frontTex.needsUpdate = true;
        depthTex.needsUpdate = true;
        particleMat.color.setHex(dark ? 0x67e8f9 : 0x0891b2);
        particleMat.opacity = dark ? 0.72 : 0.5;
        particleMat.blending = dark ? AdditiveBlending : NormalBlending;
        particleMat.needsUpdate = true;
        if (renderer) renderer.render(scene, camera);
      };
      const themeObserver = new MutationObserver(applyTheme);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      mq.addEventListener("change", applyTheme);

      // Fit camera distance dynamically so the full name always stays nicely framed
      const fit = () => {
        if (!renderer) return;
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        const aspect = w / h;
        camera.aspect = aspect;
        const vFovRad = (camera.fov * Math.PI) / 180;
        const distForWidth = (worldWidth * 1.08) / (2 * Math.tan(vFovRad / 2) * aspect);
        const distForHeight = (worldHeight * 1.55) / (2 * Math.tan(vFovRad / 2));
        camera.position.z = Math.max(distForWidth, distForHeight);
        camera.updateProjectionMatrix();
        if (reduceMotion) renderer.render(scene, camera);
      };

      resizeObserver = new ResizeObserver(fit);
      resizeObserver.observe(host);
      fit();

      // Pointer tilt (responds smoothly across the page)
      const pointer = { x: 0, y: 0 };
      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = host.getBoundingClientRect();
        const nx = (event.clientX - (rect.left + rect.width / 2)) / Math.max(window.innerWidth * 0.5, 1);
        const ny = (event.clientY - (rect.top + rect.height / 2)) / Math.max(window.innerHeight * 0.6, 1);
        pointer.x = Math.max(-1, Math.min(1, nx));
        pointer.y = Math.max(-1, Math.min(1, ny));
      };
      const onPointerLeave = () => {
        pointer.x = 0;
        pointer.y = 0;
      };

      if (!reduceMotion) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.addEventListener("pointerleave", onPointerLeave);
      }

      let onScreen = false;
      let tabVisible = !document.hidden;
      let elapsed = 0;
      let last = performance.now();

      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        if (now - last < 15) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        elapsed += dt;

        const targetRotY = pointer.x * 0.22 + Math.sin(elapsed * 0.45) * 0.05;
        const targetRotX = -pointer.y * 0.16 + Math.cos(elapsed * 0.35) * 0.03;
        root.rotation.y += (targetRotY - root.rotation.y) * 0.06;
        root.rotation.x += (targetRotX - root.rotation.x) * 0.06;

        // Gentle breathing wave across the sampled letterform particles
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < phases.length; i++) {
          const idx = i * 3;
          arr[idx + 2] = basePositions[idx + 2] + Math.sin(elapsed * 1.4 + phases[i]) * 0.14;
          arr[idx + 1] = basePositions[idx + 1] + Math.cos(elapsed * 0.9 + phases[i]) * 0.03;
        }
        posAttr.needsUpdate = true;
        particleMat.opacity = 0.58 + Math.sin(elapsed * 1.6) * 0.14;

        renderer?.render(scene, camera);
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

      intersection = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting;
          sync();
        },
        { threshold: 0.05 },
      );
      intersection.observe(host);

      const onVisibility = () => {
        tabVisible = !document.hidden;
        sync();
      };
      document.addEventListener("visibilitychange", onVisibility);

      removeListeners = () => {
        themeObserver.disconnect();
        mq.removeEventListener("change", applyTheme);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onPointerLeave);
        document.removeEventListener("visibilitychange", onVisibility);
      };

      // Render one crisp initial frame right away
      renderer.render(scene, camera);
    };

    void init();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      intersection?.disconnect();
      removeListeners?.();
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.domElement.remove();
        renderer.dispose();
      }
    };
  }, [text]);

  if (fallback) {
    return (
      <p
        className="serif text-gradient pointer-events-none mt-12 select-none text-center text-[clamp(2.2rem,8.5vw,6.8rem)] leading-[1.08] opacity-70"
        aria-hidden="true"
      >
        {text}
      </p>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="relative mt-10 h-[clamp(5.5rem,17vw,14rem)] w-full select-none"
    />
  );
}
