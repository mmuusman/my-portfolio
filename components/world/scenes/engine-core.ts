import {
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Object3D,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import type { NodeKind } from "@/data/architectures";
import { NOISE } from "../engine/materials";
import { damp, easeOut, fitDistance, lerp, smooth } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { billboard, device, lattice, mesh, spin, tube, type Device } from "./parts";
import type { EngineModuleId, SceneStates } from "./states";

const MODULES: { id: EngineModuleId; kind: NodeKind; angle: number; tone: number }[] = [
  { id: "frontend", kind: "frontend", angle: 142, tone: 0 },
  { id: "ai", kind: "ai", angle: 38, tone: 1 },
  { id: "data", kind: "database", angle: -38, tone: 0.35 },
  { id: "backend", kind: "server", angle: 218, tone: 0.7 },
];

const LENS = 1.42;

/** The hero machine: a portrait lens in front of a plasma core, held by gyroscope rings and fed by four modules. */
const createEngineCore: SceneFactory<SceneStates["engine"]> = ({ kit, preset, loadTexture, invalidate }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  const anchors = new Map<string, Object3D>();
  const segments = Math.round(160 * preset.detail);
  let state = initial;
  let distance = 14;
  let intro = 0;

  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(-3, 5, 6);
  scene.add(key);

  const machine = new Group();
  scene.add(machine);

  // Plasma core, seen around and behind the lens.
  const core = new Group();
  core.position.z = -1.1;
  const plasma = kit.shader(
    /* glsl */ `
    ${NOISE}
    varying vec3 vNormalV; varying vec3 vView; varying vec3 vLocal; uniform float uCharge;
    void main() {
      vec3 p = vLocal * 1.35;
      float t = uTime * 0.22;
      float warp = noise(p * 1.4 + vec3(0.0, t, t * 0.6));
      float cells = noise(p * 2.6 + warp * 2.4 - vec3(t * 1.4, 0.0, t));
      float veins = pow(1.0 - abs(cells), 6.0);
      float rim = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vView))), 1.8);
      vec3 color = mix(uViolet, uCyan, smoothstep(-0.35, 0.45, warp + rim * 0.5));
      color = mix(color, mix(uInk, vec3(1.0), uDark), veins * 0.55);
      gl_FragColor = paint(color, (veins * 0.62 + rim * 0.75 + 0.1) * uCharge);
    }`,
    { uCharge: { value: 1 } },
    { side: 0 },
  );
  core.add(new Mesh(new SphereGeometry(1.78, segments, segments >> 1), plasma), billboard(9.5, kit.halo("cyan", 0.55)), billboard(6, kit.halo("violet", 0.6)));
  machine.add(core);

  // Geodesic cage, open at the front so nothing crosses the face.
  const cage = lattice(2.34, preset.detail > 0.8 ? 2 : 1, 0.016, kit.metal, kit.cyan, (mid) => mid.z < 0.2);
  const cageSpin = new Group();
  cageSpin.add(cage);
  cageSpin.position.z = -0.7;
  machine.add(cageSpin);

  // Portrait lens. The photograph is shown as it is: no recolouring inside the glass.
  const lens = new Group();
  lens.position.z = 0.75;
  const portrait = kit.shader(
    /* glsl */ `
    varying vec2 vUv; uniform sampler2D uMap; uniform float uReady; uniform vec2 uTilt;
    void main() {
      vec2 c = vUv - 0.5;
      float d = length(c) * 2.0;
      vec2 uv = 0.5 + c * 0.965 + uTilt * 0.012;
      vec3 photo = texture2D(uMap, uv).rgb;
      photo = pow(photo, vec3(1.0 / 2.2));
      float edge = smoothstep(1.0, 0.985, d);
      float vignette = smoothstep(1.06, 0.74, d);
      vec3 rimTint = mix(uCyan, uViolet, smoothstep(-0.4, 0.4, c.x + c.y));
      photo = mix(mix(photo, rimTint * 0.6, 0.55), photo, vignette);
      gl_FragColor = vec4(photo, 1.0) * edge * uReady;
    }`,
    { uMap: { value: null }, uReady: { value: 0 }, uTilt: { value: { x: 0, y: 0 } } },
  );
  const glass = kit.shader(/* glsl */ `
    varying vec2 vUv; varying vec3 vNormalV; varying vec3 vView; uniform vec2 uLight;
    void main() {
      vec3 n = normalize(vNormalV), v = normalize(vView);
      float rim = pow(1.0 - abs(dot(n, v)), 3.0);
      vec3 l = normalize(vec3(uLight * 1.6 + vec2(-0.7, 0.9), 1.1));
      float gloss = pow(max(dot(reflect(-l, n), v), 0.0), 60.0);
      vec3 color = mix(mix(uCyan, uViolet, vUv.x), vec3(1.0), clamp(gloss, 0.0, 1.0));
      gl_FragColor = paint(color, rim * 0.34 + gloss * 0.5);
    }`, { uLight: { value: { x: 0, y: 0 } } }, { side: 0 });
  // A shallow dome over the photograph.
  const dome = new SphereGeometry(2.6, 64, 24, 0, Math.PI * 2, 0, Math.asin(LENS / 2.6));
  dome.rotateX(Math.PI / 2);
  dome.translate(0, 0, -Math.sqrt(2.6 * 2.6 - LENS * LENS) + 0.05);
  const bezel = mesh(new TorusGeometry(LENS + 0.075, 0.085, 20, segments), kit.metal);
  const inner = mesh(new TorusGeometry(LENS + 0.005, 0.014, 8, segments), kit.cyan, [0, 0, 0.06]);
  const back = mesh(new CylinderGeometry(LENS + 0.07, LENS - 0.1, 0.36, segments, 1), kit.body, [0, 0, -0.2]);
  back.rotation.x = Math.PI / 2;
  const scale = new Mesh(new RingGeometry(LENS + 0.24, LENS + 0.52, segments, 1), kit.dial(96, { inner: (LENS + 0.24) / (LENS + 0.52), strength: 0.85 }));
  scale.geometry.scale(1 / (LENS + 0.52), 1 / (LENS + 0.52), 1);
  scale.scale.setScalar(LENS + 0.52);
  scale.position.z = -0.12;
  lens.add(back, new Mesh(new CircleGeometry(LENS, segments), portrait), new Mesh(dome, glass), bezel, inner, scale);
  // Fasteners around the bezel.
  const bolts = new InstancedMesh(new CylinderGeometry(0.035, 0.035, 0.05, 6), kit.body, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    bolts.setMatrixAt(i, new Matrix4().makeRotationX(Math.PI / 2).setPosition(Math.cos(a) * (LENS + 0.075), Math.sin(a) * (LENS + 0.075), 0.08));
  }
  lens.add(bolts);
  machine.add(lens);

  // Gyroscope rings. The near side passes below the chest and the far side behind the head, so the face stays clear.
  const gyros = [
    { r: 2.5, width: 0.16, tilt: -1.0, lean: 0.12, speed: 0.16, ticks: true },
    { r: 2.98, width: 0.07, tilt: -1.06, lean: -0.26, speed: -0.11, ticks: false },
    { r: 3.42, width: 0.035, tilt: -1.14, lean: 0.2, speed: 0.07, ticks: false },
  ].map((spec, index) => {
    const holder = new Group();
    holder.rotation.set(spec.tilt, spec.lean, 0);
    const ring = new Group();
    const band = new CylinderGeometry(spec.r, spec.r, spec.width, segments, 1, true);
    const outer = new Mesh(band, kit.metal);
    const inside = new Mesh(new CylinderGeometry(spec.r - 0.05, spec.r - 0.05, spec.width, segments, 1, true).scale(1, 1, -1), kit.body);
    for (const part of [outer, inside]) part.rotation.x = Math.PI / 2;
    ring.add(outer, inside);
    for (const side of [-1, 1]) ring.add(mesh(new TorusGeometry(spec.r - 0.025, 0.028, 8, segments), kit.metal, [0, 0, (side * spec.width) / 2]));
    if (spec.ticks) {
      const count = 72;
      const marks = new InstancedMesh(new CylinderGeometry(0.012, 0.012, 0.1, 5), kit.cyan, count);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        marks.setMatrixAt(i, new Matrix4().makeRotationX(Math.PI / 2).setPosition(Math.cos(a) * (spec.r + 0.012), Math.sin(a) * (spec.r + 0.012), 0));
      }
      ring.add(marks);
    }
    const bead = mesh(new SphereGeometry(0.085, 20, 14), index === 1 ? kit.violet : kit.cyan, [spec.r, 0, 0]);
    bead.add(billboard(0.9, kit.halo(index === 1 ? "violet" : "cyan", 0.9)));
    ring.add(bead);
    holder.add(ring);
    machine.add(holder);
    return { holder, ring, ...spec };
  });

  // Four modules, joined to the core by conduits.
  const modules = MODULES.map(({ id, kind, angle, tone }) => {
    const rad = (angle * Math.PI) / 180;
    const home = new Vector3(Math.cos(rad) * 3.42, Math.sin(rad) * 2.66, 0.35);
    const part: Device = device(kind, kit);
    const holder = new Group();
    holder.position.copy(home);
    part.group.scale.setScalar(0.92);
    holder.add(part.group);
    const label = new Object3D();
    label.position.set(0, -0.86, 0);
    holder.add(label);
    anchors.set(id, label);
    const flow = kit.conduit({ tone, density: 2.4, direction: -1 });
    const inward = home.clone().normalize();
    const side = new Vector3(-inward.y, inward.x, 0);
    const along = (distance: number, bend: number, z: number) => inward.clone().multiplyScalar(distance).addScaledVector(side, bend).setZ(z);
    const reach = home.length();
    const pipe = tube([along(1.62, 0, -0.1), along(2.05, 0.05, 0.12), along(reach * 0.72, 0.16, 0.3), along(reach * 0.96, 0, 0.3)], 0.045, flow);
    machine.add(holder, pipe);
    return { id, home, holder, part, flow, pipe, energy: 0.5, seed: angle };
  });

  void loadTexture(state.portrait, "/profile.jpg").then((texture) => {
    if (!texture) return;
    portrait.uniforms.uMap.value = texture;
    portrait.uniforms.uReady.value = 1;
    invalidate();
  });

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      state = next;
    },
    resize() {
      distance = fitDistance(camera, 4.35, 3.75) + 0.6;
    },
    update({ time, dt, px, py, scroll, motion }) {
      intro = motion ? Math.min(1, intro + dt / 2.1) : 1;
      const open = smooth(0.12, 0.95, scroll);
      const focus = state.active ? modules.find((module) => module.id === state.active) : undefined;

      camera.position.set(lerp(0, 0.9, open) + px * 0.55, py * 0.4 + lerp(0.15, 1.3, open), distance * lerp(1.14, 1, easeOut(intro)) - open * 2.4);
      camera.lookAt(focus ? focus.home.x * 0.08 : 0, focus ? focus.home.y * 0.06 : 0, 0);
      machine.rotation.y = damp(machine.rotation.y, px * 0.16 + (focus ? -focus.home.x * 0.045 : 0), 3, dt);
      machine.rotation.x = damp(machine.rotation.x, -py * 0.1 + (focus ? focus.home.y * 0.03 : 0), 3, dt);

      lens.rotation.set(-py * 0.12, px * 0.16, 0);
      lens.scale.setScalar(easeOut(intro * 1.7) * (1 - open * 0.22) || 0.001);
      scale.rotation.z = time * 0.05;
      portrait.uniforms.uTilt.value = { x: -px, y: -py };
      glass.uniforms.uLight.value = { x: px, y: py };
      plasma.uniforms.uCharge.value = easeOut(intro) * (0.9 + Math.sin(time * 0.9) * 0.1 + open * 0.35);
      core.rotation.y = time * 0.12;
      cageSpin.rotation.set(0, 0, time * 0.045);
      cageSpin.scale.setScalar(easeOut(intro * 1.35 - 0.2) * (1 + open * 0.5) || 0.001);

      gyros.forEach((gyro, i) => {
        const arrive = easeOut(intro * 1.5 - 0.16 * (i + 1));
        gyro.ring.rotation.z = time * gyro.speed + (1 - arrive) * 3;
        gyro.holder.rotation.x = gyro.tilt + Math.sin(time * 0.23 + i * 2) * 0.045 + open * (0.5 + i * 0.32);
        gyro.holder.rotation.y = gyro.lean + Math.cos(time * 0.19 + i) * 0.05 + open * (i - 1) * 0.5;
        gyro.holder.scale.setScalar(lerp(1.5, 1, arrive) * (1 + open * 0.34 * (i + 1)));
        gyro.holder.visible = arrive > 0.01;
      });

      modules.forEach((module, i) => {
        const arrive = easeOut(intro * 1.7 - 0.55 - i * 0.07);
        const active = state.active === module.id;
        module.energy = damp(module.energy, active ? 1.6 : state.active ? 0.25 : 0.7, 5, dt);
        module.flow.uniforms.uFlow.value = module.energy * arrive;
        const bob = Math.sin(time * 0.6 + module.seed) * 0.07;
        module.holder.position.copy(module.home).multiplyScalar(lerp(1.55, 1, arrive) + open * 0.5);
        module.holder.position.y += bob;
        module.holder.scale.setScalar(Math.max(0.001, arrive) * (active ? 1.14 : 1));
        module.part.group.rotation.set(0.22 + Math.sin(time * 0.4 + i) * 0.07, -module.home.x * 0.11 + Math.sin(time * 0.31 + i * 1.7) * 0.2, 0);
        (module.pipe as Mesh).scale.setScalar(1 + open * 0.42);
        module.pipe.visible = arrive > 0.4;
      });
      spin(modules.map((module) => module.part), dt);
    },
    dispose() {
      (portrait as ShaderMaterial).uniforms.uMap.value = null;
    },
  };
};

export default createEngineCore;
