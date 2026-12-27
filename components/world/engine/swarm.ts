import { BufferAttribute, BufferGeometry, OrthographicCamera, Points, Scene, Vector2, Vector3 } from "three";
import { clearFormations, formation } from "./formations";
import type { Kit } from "./materials";
import { damp, lerp, seeded } from "./math";
import type { FormationId } from "./types";

/** Brightness once settled. Shapes that sit behind a working diagram stay quiet. */
const SETTLED: Record<FormationId, number> = { engine: 0.9, slabs: 0.42, clusters: 0.5, vortex: 0.75, layers: 0.4, helix: 0.5, name: 0.85, identity: 0.6, field: 0.5 };

export type Anchor = { formation: FormationId; x: number; y: number; width: number; height: number };

const VERTEX = /* glsl */ `
  attribute vec3 aFrom; attribute vec3 aTo; attribute vec4 aSeed;
  uniform float uTime, uT, uDpr, uFlow, uBurst; uniform vec3 uA, uB; uniform vec2 uSpin, uPointer;
  varying float vMix, vAlpha, vSoft;
  vec2 place(vec3 p, vec3 anchor, float spin, out float depth) {
    float s = sin(spin), c = cos(spin);
    p.xz = mat2(c, -s, s, c) * p.xz;
    depth = p.z;
    return anchor.xy + p.xy * anchor.z * (1.0 + p.z * 0.16);
  }
  void main() {
    float t = smoothstep(aSeed.x * 0.5, aSeed.x * 0.5 + 0.5, uT);
    float za, zb;
    vec2 a = place(aFrom, uA, uSpin.x, za);
    vec2 b = place(aTo, uB, uSpin.y, zb);
    float transit = 4.0 * t * (1.0 - t);
    vec2 p = mix(a, b, t);
    vec2 swirl = vec2(sin(p.y * 0.006 + aSeed.y * 6.28 + uTime * 0.4), cos(p.x * 0.006 + aSeed.z * 6.28 + uTime * 0.35));
    p += swirl * (2.0 + transit * 130.0 * uFlow);
    p += (aSeed.yz - 0.5) * uBurst * vec2(1500.0, 900.0) * (0.35 + aSeed.w);
    vec2 away = p - uPointer; float near = exp(-dot(away, away) / 9000.0);
    p += normalize(away + 0.001) * near * 26.0;
    float z = mix(za, zb, t);
    // Depth of field: points far from the focal plane grow and fade.
    float blur = smoothstep(0.35, 1.3, abs(z - 0.25));
    gl_Position = projectionMatrix * vec4(p, 0.0, 1.0);
    gl_PointSize = (1.3 + aSeed.w * 1.7 + blur * 5.0 + near * 1.5) * uDpr;
    vMix = aSeed.y; vSoft = blur;
    vAlpha = mix(0.85, 0.16, blur) * mix(0.55, 1.0, aSeed.w) * (1.0 - transit * 0.35);
  }
`;

const FRAGMENT = /* glsl */ `
  varying float vMix, vAlpha, vSoft; uniform float uOpacity;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float disc = smoothstep(1.0, mix(0.35, 0.0, vSoft), d);
    vec3 color = mix(uCyan, uViolet, smoothstep(0.5, 0.95, vMix));
    gl_FragColor = paint(color, disc * vAlpha * uOpacity * mix(0.62, 0.9, uDark));
  }
`;

/**
 * One field of particles for the whole page. As you scroll, it leaves one scene,
 * crosses the text between them and settles into the shape of the next.
 */
export class Swarm {
  readonly scene = new Scene();
  readonly camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);
  private geometry = new BufferGeometry();
  private uniforms = {
    uT: { value: 0 },
    uDpr: { value: 1 },
    uFlow: { value: 1 },
    uBurst: { value: 0 },
    uOpacity: { value: 0 },
    uA: { value: new Vector3() },
    uB: { value: new Vector3() },
    uSpin: { value: new Vector2() },
    uPointer: { value: new Vector2(-9999, -9999) },
  };
  private attributes = new Map<Float32Array, BufferAttribute>();
  private burstTarget = 0;

  constructor(kit: Kit, private count: number) {
    const random = seeded(90210);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = random();
    this.geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));
    this.assign("aFrom", formation("field", count));
    this.assign("aTo", formation("field", count));
    this.geometry.setAttribute("position", this.geometry.getAttribute("aFrom"));
    const points = new Points(this.geometry, kit.shader(FRAGMENT, this.uniforms, { vertex: VERTEX, depthTest: false }));
    points.frustumCulled = false;
    this.scene.add(points);
  }

  private assign(name: "aFrom" | "aTo", data: Float32Array) {
    let attribute = this.attributes.get(data);
    if (!attribute) {
      attribute = new BufferAttribute(data, 3);
      this.attributes.set(data, attribute);
    }
    if (this.geometry.getAttribute(name) !== attribute) this.geometry.setAttribute(name, attribute);
  }

  setBurst(target: number) {
    this.burstTarget = target;
  }

  resize(width: number, height: number, dpr: number) {
    this.camera.left = -width / 2;
    this.camera.right = width / 2;
    this.camera.top = height / 2;
    this.camera.bottom = -height / 2;
    this.camera.updateProjectionMatrix();
    this.uniforms.uDpr.value = dpr;
  }

  private place(target: Vector3, anchor: Anchor) {
    const scale = anchor.formation === "name" ? anchor.width * 0.45 : anchor.formation === "field" ? anchor.width / 2 : Math.min(anchor.width, anchor.height) * 0.43;
    target.set(anchor.x, anchor.y, scale);
  }

  update(time: number, dt: number, from: Anchor, to: Anchor, t: number, pointer: { x: number; y: number }) {
    const u = this.uniforms;
    this.assign("aFrom", formation(from.formation, this.count, from.width / from.height));
    this.assign("aTo", formation(to.formation, this.count, to.width / to.height));
    this.place(u.uA.value, from);
    this.place(u.uB.value, to);
    const spin = (id: FormationId) => (id === "name" || id === "field" ? 0 : id === "layers" || id === "slabs" ? Math.sin(time * 0.2) * 0.3 : time * 0.07);
    u.uSpin.value.set(spin(from.formation), spin(to.formation));
    u.uT.value = t;
    u.uPointer.value.set(pointer.x, pointer.y);
    u.uBurst.value = damp(u.uBurst.value, this.burstTarget, this.burstTarget ? 3.2 : 1.8, dt);
    const crossing = 4 * t * (1 - t);
    const target = lerp(SETTLED[from.formation], SETTLED[to.formation], t) * (1 - crossing) + 0.8 * crossing;
    u.uOpacity.value = damp(u.uOpacity.value, target, 1.6, dt);
  }

  dispose() {
    this.geometry.dispose();
    this.attributes.clear();
    clearFormations();
  }
}
