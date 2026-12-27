import { Color, NeutralToneMapping, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer, type Texture, type WebGLRenderTarget } from "three";
import { createEnvironment } from "./environment";
import { createKit, createSharedUniforms, disposeTree, type Kit } from "./materials";
import { clamp, damp, lerp, smooth } from "./math";
import { Swarm, type Anchor } from "./swarm";
import type { Preset } from "./quality";
import type { FormationId, Frame, SceneFactory, SceneInstance } from "./types";

export type StageLayer = "page" | "overlay";
export type StageOptions = {
  element: HTMLElement;
  layer: StageLayer;
  formation?: FormationId;
  /** Rests the background particles while this stage is on the page, so a demo has the visitor's full attention. */
  quiet?: boolean;
  state: unknown;
  emit: (event: unknown) => void;
};

type Mounted = StageOptions & {
  instance: SceneInstance;
  labels: Map<string, HTMLElement>;
  labelsDirty: boolean;
  observer: MutationObserver;
  detach: () => void;
  width: number;
  height: number;
  px: number;
  py: number;
  shown: boolean;
  /** 0 draws in the element's own place, 1 across the whole window. */
  spread: number;
};

type Area = Pick<DOMRect, "left" | "top" | "right" | "bottom" | "width" | "height">;

export type EngineOptions = {
  canvas: HTMLCanvasElement;
  preset: Preset;
  motion: boolean;
  dark: boolean;
  onLost: () => void;
  onRestored: () => void;
  /** Called when lowering resolution was not enough to keep a usable frame rate. */
  onStruggle: () => void;
};

/** Hands a label back to the stylesheet, which has its own fallback position for it. */
function releaseLabels(stage: Mounted) {
  delete stage.element.dataset.live;
  stage.shown = false;
  stage.labels.forEach((label) => {
    label.style.removeProperty("transform");
    label.style.removeProperty("z-index");
    label.style.removeProperty("--far");
    label.style.removeProperty("visibility");
  });
}

const MIN_FRAME = 12;
const SLOW_FRAME = 27;
const SAMPLE = 50;

/**
 * Draws every 3D scene on the page with one WebGL context. A fixed canvas sits
 * behind the content; each scene is drawn into the rectangle of the DOM element
 * that owns it, and is skipped entirely while that element is off screen.
 */
export class WorldEngine {
  private renderer: WebGLRenderer;
  private kit: Kit;
  private shared = createSharedUniforms();
  private environments = new Map<boolean, WebGLRenderTarget>();
  private swarm: Swarm | null = null;
  private stages = new Set<Mounted>();
  private textures = new Map<string, Promise<Texture | null>>();
  private frame = 0;
  private last = 0;
  private time = 6;
  private width = 1;
  private height = 1;
  private dprScale = 1;
  private samples: number[] = [];
  private paused = false;
  private smoothRuns = 0;
  /** How often resolution may still be raised again after a slow spell. */
  private raises = 2;
  private settleUntil = 0;
  private lost = false;
  private disposed = false;
  private pointer = { x: -9999, y: -9999, active: false };
  private cleanup: (() => void)[] = [];
  private projected = new Vector3();

  constructor(private options: EngineOptions) {
    const { canvas, preset } = options;
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: preset.antialias, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.setClearColor(new Color(0), 0);
    this.renderer.autoClear = false;
    this.kit = createKit(this.shared, preset);
    if (options.motion) this.swarm = new Swarm(this.kit, preset.swarm);
    this.setTheme(options.dark);

    const listen = <K extends keyof WindowEventMap>(target: Window | Document | HTMLElement, type: K | string, handler: (event: never) => void, passive = true) => {
      target.addEventListener(type, handler as EventListener, { passive });
      this.cleanup.push(() => target.removeEventListener(type, handler as EventListener));
    };
    listen(window, "pointermove", (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      this.pointer = { x: event.clientX, y: event.clientY, active: true };
    });
    listen(document.documentElement, "pointerleave", () => {
      this.pointer = { x: -9999, y: -9999, active: false };
    });
    listen(document, "visibilitychange", () => this.wake());
    listen(window, "scroll", () => this.invalidate());
    listen(canvas, "webglcontextlost", (event: Event) => {
      event.preventDefault();
      this.lost = true;
      this.stop();
      this.stages.forEach(releaseLabels);
      options.onLost();
    }, false);
    listen(canvas, "webglcontextrestored", () => {
      this.lost = false;
      this.environments.clear();
      this.applyEnvironment();
      options.onRestored();
      this.wake();
    });

    const observer = new ResizeObserver(() => this.resize());
    observer.observe(canvas);
    this.cleanup.push(() => observer.disconnect());
    this.resize();
  }

  private resize() {
    const { canvas, preset } = this.options;
    this.width = Math.max(1, canvas.clientWidth);
    this.height = Math.max(1, canvas.clientHeight);
    const dpr = Math.max(0.6, Math.min(window.devicePixelRatio || 1, preset.maxDpr) * this.dprScale);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.swarm?.resize(this.width, this.height, dpr);
    this.settle();
    this.invalidate();
  }

  setTheme(dark: boolean) {
    this.options.dark = dark;
    this.kit.setTheme(dark);
    this.applyEnvironment();
    this.stages.forEach((stage) => stage.instance.theme?.(dark));
    this.invalidate();
  }

  private applyEnvironment() {
    const { dark } = this.options;
    if (!this.environments.has(dark)) this.environments.set(dark, createEnvironment(this.renderer, dark));
    this.stages.forEach((stage) => this.light(stage.instance));
  }

  private light(instance: SceneInstance) {
    instance.scene.environment = this.environments.get(this.options.dark)?.texture ?? null;
    instance.scene.environmentIntensity = this.options.dark ? 1.25 : 1.15;
  }

  private loadTexture = (url: string, fallback?: string): Promise<Texture | null> => {
    const known = this.textures.get(url);
    if (known) return known;
    const loader = new TextureLoader();
    const load = (source: string) => loader.loadAsync(source).then((texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      return texture;
    });
    const promise = load(url)
      .catch(() => (fallback ? load(fallback) : null))
      .catch(() => null)
      .then((texture) => {
        if (this.disposed) texture?.dispose();
        else this.invalidate();
        return texture;
      });
    this.textures.set(url, promise);
    return promise;
  };

  mount(factory: SceneFactory, options: StageOptions) {
    const { element } = options;
    const instance = factory(
      {
        renderer: this.renderer,
        preset: this.options.preset,
        kit: this.kit,
        emit: (event) => {
          const { burst, spread } = (event ?? {}) as { burst?: number; spread?: number };
          if (typeof burst === "number") this.swarm?.setBurst(burst);
          else if (typeof spread === "number") stage.spread = spread;
          else options.emit(event);
        },
        invalidate: () => this.invalidate(),
        loadTexture: this.loadTexture,
      },
      options.state,
    );
    this.light(instance);
    instance.theme?.(this.options.dark);

    const stage: Mounted = {
      ...options,
      instance,
      labels: new Map(),
      labelsDirty: true,
      observer: new MutationObserver(() => {
        stage.labelsDirty = true;
        this.invalidate();
      }),
      detach: this.bindInput(element, instance, options.layer),
      width: 0,
      height: 0,
      px: 0,
      py: 0,
      shown: false,
      spread: 0,
    };
    stage.observer.observe(element, { childList: true, subtree: true });
    this.stages.add(stage);
    this.settle();
    this.wake();

    return {
      setState: (state: unknown) => {
        instance.setState(state);
        stage.labelsDirty = true;
        this.invalidate();
      },
      unmount: () => {
        if (!this.stages.delete(stage)) return;
        stage.detach();
        stage.observer.disconnect();
        releaseLabels(stage);
        instance.dispose();
        disposeTree(instance.scene, this.kit);
        this.wake();
      },
    };
  }

  /** Horizontal drags turn the scene and two fingers zoom it. Vertical swipes still scroll the page. */
  private bindInput(element: HTMLElement, instance: SceneInstance, layer: StageLayer) {
    if (!instance.drag) return () => {};
    let id = -1;
    let x = 0;
    let y = 0;
    let travel = 0;
    const touches = new Map<number, { x: number; y: number }>();
    let spread = 0;
    const measure = () => {
      const [a, b] = [...touches.values()];
      return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (event.pointerType === "touch") {
        touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
        spread = measure();
        if (touches.size > 1) {
          id = -1;
          travel = 99; // Lifting two fingers off a label must not press it.
          return;
        }
      }
      [id, x, y, travel] = [event.pointerId, event.clientX, event.clientY, 0];
    };
    const move = (event: PointerEvent) => {
      if (touches.has(event.pointerId)) touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (touches.size === 2 && instance.zoom) {
        const next = measure();
        instance.zoom((spread - next) * 3);
        spread = next;
        this.invalidate();
        return;
      }
      if (event.pointerId !== id) return;
      const dx = event.clientX - x;
      const dy = event.clientY - y;
      [x, y] = [event.clientX, event.clientY];
      travel += Math.abs(dx) + Math.abs(dy);
      if (travel < 6) return;
      if (!element.hasPointerCapture(id)) {
        element.setPointerCapture(id);
        element.dataset.dragging = "true";
      }
      instance.drag!(dx / Math.max(1, element.clientWidth), dy / Math.max(1, element.clientHeight));
      this.invalidate();
    };
    const up = (event: PointerEvent) => {
      touches.delete(event.pointerId);
      if (event.pointerId !== id) return;
      id = -1;
      delete element.dataset.dragging;
    };
    // A drag that ends on a label must not also press it.
    const click = (event: MouseEvent) => {
      if (travel > 8 && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      travel = 0;
    };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      instance.zoom?.(event.deltaY);
      this.invalidate();
    };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("click", click, true);
    // Only the immersive view captures the wheel. On the page it always scrolls.
    if (layer === "overlay" && instance.zoom) element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("click", click, true);
      element.removeEventListener("wheel", wheel);
    };
  }

  setMotion(motion: boolean) {
    this.options.motion = motion;
    if (motion && !this.swarm) {
      this.swarm = new Swarm(this.kit, this.options.preset.swarm);
      this.resize();
    } else if (!motion && this.swarm) {
      this.swarm.dispose();
      this.swarm = null;
    }
    this.stop();
    this.wake();
  }

  /** Draws one frame soon. With motion on, the loop is already doing that. */
  invalidate() {
    if (!this.frame && !this.disposed) this.wake();
  }

  /** Stops drawing while a dialog covers the page, so the dialog gets the whole main thread. */
  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) this.stop();
    else this.wake();
  }

  private settle() {
    this.settleUntil = performance.now() + 1600;
    this.samples = [];
  }

  private stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private wake() {
    if (this.frame || this.paused || this.lost || this.disposed || document.hidden) return;
    this.last = performance.now();
    this.settle();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.disposed || this.lost || document.hidden) return;
    const { motion } = this.options;
    const elapsed = now - this.last;
    if (motion && elapsed < MIN_FRAME) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    this.last = now;
    if (motion) this.measure(now, elapsed);
    const dt = motion ? Math.min(elapsed / 1000, 0.05) : 10;
    if (motion) this.time += dt;
    this.draw(dt);
    if (motion && this.stages.size > 0) this.frame = requestAnimationFrame(this.tick);
  };

  /** Lowers resolution when frames run long, then reports back if that was not enough. */
  private measure(now: number, elapsed: number) {
    if (now < this.settleUntil || elapsed > 400) return;
    this.samples.push(elapsed);
    if (this.samples.length < SAMPLE) return;
    const median = this.samples.sort((a, b) => a - b)[SAMPLE >> 1];
    this.samples = [];
    if (median < SLOW_FRAME) {
      // A slow spell can be another program's fault, so earn the lost resolution back.
      this.smoothRuns = median < 18 ? this.smoothRuns + 1 : 0;
      if (this.dprScale < 1 && this.smoothRuns >= 5 && this.raises > 0) {
        this.raises--;
        this.smoothRuns = 0;
        this.dprScale = Math.min(1, this.dprScale / 0.78);
        this.resize();
      }
      return;
    }
    this.smoothRuns = 0;
    if (this.dprScale > 0.6) {
      this.dprScale *= 0.78;
      this.resize();
    } else {
      this.settle();
      this.options.onStruggle();
    }
  }

  private draw(dt: number) {
    const { renderer, width, height } = this;
    this.shared.uTime.value = this.time;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    renderer.clear();
    if (this.stages.size === 0) return;

    const overlay = [...this.stages].some((stage) => stage.layer === "overlay");
    const entries = [...this.stages].filter((stage) => !overlay || stage.layer === "overlay").map((stage) => ({ stage, rect: this.area(stage) }));
    if (this.swarm && !overlay && !entries.some(({ stage }) => stage.quiet)) this.drawSwarm(dt, entries);

    renderer.setScissorTest(true);
    for (const { stage, rect } of entries) {
      if (rect.width < 2 || rect.height < 2 || rect.bottom < 0 || rect.top > height) continue;
      if (rect.width !== stage.width || rect.height !== stage.height) {
        [stage.width, stage.height] = [rect.width, rect.height];
        stage.instance.camera.aspect = rect.width / rect.height;
        stage.instance.resize(rect.width, rect.height);
        stage.instance.camera.updateProjectionMatrix();
      }
      const over = this.pointer.active && this.pointer.y > rect.top - 80 && this.pointer.y < rect.bottom + 80;
      const inside = over && this.pointer.x > rect.left && this.pointer.x < rect.right && this.pointer.y > rect.top && this.pointer.y < rect.bottom;
      const tx = over ? clamp(((this.pointer.x - rect.left) / rect.width) * 2 - 1, -1.4, 1.4) : 0;
      const ty = over ? clamp(1 - ((this.pointer.y - rect.top) / rect.height) * 2, -1.2, 1.2) : 0;
      stage.px = damp(stage.px, tx, 4, dt);
      stage.py = damp(stage.py, ty, 4, dt);
      const frame: Frame = {
        time: this.time,
        dt,
        px: stage.px,
        py: stage.py,
        scroll: (height / 2 - (rect.top + rect.height / 2)) / height,
        attention: inside || stage.element.contains(document.activeElement),
        motion: this.options.motion,
      };
      stage.instance.update(frame);
      const bottom = height - rect.bottom;
      renderer.setViewport(rect.left, bottom, rect.width, rect.height);
      renderer.setScissor(rect.left, bottom, rect.width, rect.height);
      renderer.clearDepth();
      renderer.render(stage.instance.scene, stage.instance.camera);
      this.placeLabels(stage);
      if (!stage.shown) {
        stage.shown = true;
        stage.element.dataset.live = "true";
      }
    }
  }

  /** Where a stage is drawn. A scene can ask to grow from its own place in the page to the whole window. */
  private area({ element, spread }: Mounted): Area {
    const box = element.getBoundingClientRect();
    if (!spread) return box;
    const left = lerp(box.left, 0, spread);
    const top = lerp(box.top, 0, spread);
    const right = lerp(box.right, this.width, spread);
    const bottom = lerp(box.bottom, this.height, spread);
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  private drawSwarm(dt: number, entries: { stage: Mounted; rect: Area }[]) {
    const { width, height } = this;
    const anchors = entries
      .filter(({ stage, rect }) => stage.formation && rect.width > 2)
      .sort((a, b) => a.rect.top - b.rect.top)
      .map(({ stage, rect }) => ({
        formation: stage.formation!,
        x: rect.left + rect.width / 2 - width / 2,
        y: height / 2 - (rect.top + rect.height / 2),
        width: rect.width,
        height: rect.height,
      }));
    const field: Anchor = { formation: "field", x: 0, y: 0, width: Math.max(width, height) * 1.1, height };
    let index = 0;
    while (index < anchors.length - 1 && anchors[index + 1].y >= 0) index++;
    const from = anchors[index] ?? field;
    const to = anchors[index + 1] ?? from;
    const span = to.y - from.y;
    const t = to === from ? 0 : smooth(0.24, 0.76, clamp(-from.y / span));
    const pointer = this.pointer.active ? { x: this.pointer.x - width / 2, y: height / 2 - this.pointer.y } : { x: -9999, y: -9999 };
    this.swarm!.update(this.time, dt, from, to, t, pointer);
    this.renderer.render(this.swarm!.scene, this.swarm!.camera);
  }

  /** Moves DOM labels onto their 3D anchors, so labels stay real, focusable elements. */
  private placeLabels(stage: Mounted) {
    if (stage.labelsDirty) {
      stage.labelsDirty = false;
      stage.labels.clear();
      stage.element.querySelectorAll<HTMLElement>("[data-anchor]").forEach((label) => stage.labels.set(label.dataset.anchor!, label));
    }
    const { camera, anchors } = stage.instance;
    // A studio shows a stage inside a scaled-down device, where one CSS pixel is less than one screen pixel.
    const { offsetWidth: width, offsetHeight: height } = stage.element;
    stage.labels.forEach((label, id) => {
      const anchor = anchors.get(id);
      if (!anchor) return;
      anchor.getWorldPosition(this.projected);
      const depth = this.projected.distanceTo(camera.position);
      this.projected.project(camera);
      const x = (this.projected.x * 0.5 + 0.5) * width;
      const y = (0.5 - this.projected.y * 0.5) * height;
      const half = label.offsetWidth / 2 + 4;
      const near = camera.position.length();
      label.style.transform = `translate3d(${clamp(x, half, Math.max(half, width - half)).toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      label.style.setProperty("--far", clamp((depth - near) / 4 + 0.2).toFixed(2));
      label.style.zIndex = String(Math.round(100 - depth));
      // A scene hides an anchor when something solid stands in front of it.
      label.style.visibility = anchor.visible ? "" : "hidden";
    });
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.cleanup.forEach((fn) => fn());
    this.stages.forEach((stage) => {
      stage.detach();
      stage.observer.disconnect();
      releaseLabels(stage);
      stage.instance.dispose();
      disposeTree(stage.instance.scene, this.kit);
    });
    this.stages.clear();
    this.swarm?.dispose();
    this.textures.forEach((promise) => void promise.then((texture) => texture?.dispose()));
    this.environments.forEach((target) => target.dispose());
    this.kit.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
