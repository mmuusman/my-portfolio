import { CatmullRomCurve3, DirectionalLight, Group, IcosahedronGeometry, Mesh, Object3D, PerspectiveCamera, RingGeometry, Scene, SphereGeometry, TubeGeometry, Vector3, type ShaderMaterial } from "three";
import { clamp, damp, fitDistance } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { billboard, lattice, mesh } from "./parts";
import type { SceneStates } from "./states";

const R = 2.55;

type Hub = { id: string; group: Group; cage: Group; dial: ShaderMaterial; halo: ShaderMaterial; yaw: number; pitch: number; energy: number };
type Star = { name: string; hub: string; group: Group; halo: ShaderMaterial; flow: ShaderMaterial; energy: number };

/** Skill categories as hubs on a sphere, each with its technologies in orbit around it. */
const createConstellation: SceneFactory<SceneStates["constellation"]> = ({ kit, preset }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 60);
  const anchors = new Map<string, Object3D>();
  const light = new DirectionalLight(0xffffff, 1.7);
  light.position.set(-3, 5, 7);
  scene.add(light);
  const globe = new Group();
  scene.add(globe);

  let state = initial;
  let distance = 12;
  let zoom = 1;
  let yaw = 0.5;
  let pitch = 0.12;
  let yawTarget = 0.5;
  let pitchTarget = 0.12;
  let idle = 0;
  let seenReset = initial.reset;
  let seenNudge = initial.nudge;
  let seenActive: string | null = null;
  const places = new Map<string, Vector3>();

  // Graduated equators, so rotation is easy to read.
  for (const [tilt, strength] of [[Math.PI / 2, 0.45], [1.05, 0.22]] as const) {
    const ring = new Mesh(new RingGeometry(0.95, 1, Math.round(160 * preset.detail)), kit.dial(120, { inner: 0.95, strength }));
    ring.rotation.x = tilt;
    ring.scale.setScalar(R * 1.42);
    globe.add(ring);
  }
  globe.add(billboard(5.4, kit.halo("violet", 0.35)), billboard(2.2, kit.halo("cyan", 0.45)));

  const hubs: Hub[] = initial.groups.map((group, i, all) => {
    const y = 0.62 * Math.cos((i / all.length) * Math.PI * 2 + 0.4);
    const angle = (i / all.length) * Math.PI * 2;
    const flat = Math.sqrt(1 - y * y * 0.6);
    const position = new Vector3(Math.sin(angle) * flat, y, Math.cos(angle) * flat).multiplyScalar(R);
    places.set(`g:${group.id}`, position);
    const holder = new Group();
    holder.position.copy(position);
    const cage = lattice(0.34, 1, 0.009, kit.metal, i % 2 ? kit.violet : kit.cyan);
    const halo = kit.halo(i % 2 ? "violet" : "cyan", 0.7);
    const dial = kit.dial(40, { inner: 0.88, strength: 0.4, tone: i % 2 });
    const ring = new Mesh(new RingGeometry(0.88, 1, 72), dial);
    ring.scale.setScalar(0.56);
    ring.lookAt(position);
    const label = new Object3D();
    label.position.y = -0.62;
    holder.add(cage, mesh(new IcosahedronGeometry(0.14, 2), i % 2 ? kit.violet : kit.cyan), billboard(1.7, halo), ring, label);
    anchors.set(`g:${group.id}`, label);
    globe.add(holder);
    return { id: group.id, group: holder, cage, halo, dial, yaw: -angle, pitch: Math.atan2(position.y, Math.hypot(position.x, position.z)), energy: 0 };
  });

  const stars: Star[] = initial.groups.flatMap((group) => {
    const centre = places.get(`g:${group.id}`)!;
    const out = centre.clone().normalize();
    const right = new Vector3(0, 1, 0).cross(out).normalize();
    const up = out.clone().cross(right);
    const count = group.skills.length;
    return group.skills.map((name, k) => {
      const a = (k / count) * Math.PI * 2 + 0.35;
      const reach = count > 5 ? (k % 2 ? 1.36 : 1.06) : 1.08;
      const position = centre.clone().addScaledVector(right, Math.cos(a) * reach * 1.16).addScaledVector(up, Math.sin(a) * reach * 0.9).addScaledVector(out, 0.32);
      places.set(`s:${name}`, position);
      const holder = new Group();
      holder.position.copy(position);
      const halo = kit.halo("cyan", 0.4);
      const label = new Object3D();
      label.position.y = -0.24;
      holder.add(mesh(new SphereGeometry(0.095, 24, 16), kit.metal), mesh(new SphereGeometry(0.045, 12, 8), kit.cyan, [0, 0, 0.075]), billboard(0.8, halo), label);
      anchors.set(`s:${name}`, label);
      const middle = centre.clone().add(position).multiplyScalar(0.5).addScaledVector(out, 0.1);
      const flow = kit.conduit({ flow: 0.2, density: 1 });
      globe.add(holder, new Mesh(new TubeGeometry(new CatmullRomCurve3([centre, middle, position]), 16, 0.011, 6), flow));
      return { name, hub: group.id, group: holder, halo, flow, energy: 0 };
    });
  });

  const bridges = initial.links.flatMap(([a, b]) => {
    const from = places.get(`s:${a}`);
    const to = places.get(`s:${b}`);
    if (!from || !to) return [];
    const middle = from.clone().add(to).multiplyScalar(0.5);
    middle.setLength(Math.max(1.1, middle.length() * 0.82));
    const flow = kit.conduit({ flow: 0.3, tone: 1, density: 1.4 });
    globe.add(new Mesh(new TubeGeometry(new CatmullRomCurve3([from, middle, to]), 36, 0.012, 6), flow));
    return [{ a, b, flow }];
  });

  const face = (id: string) => {
    const hub = hubs.find((item) => item.id === id);
    if (!hub) return;
    const turn = Math.PI * 2;
    yawTarget = hub.yaw + Math.round((yawTarget - hub.yaw) / turn) * turn;
    pitchTarget = hub.pitch * 0.9;
  };

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      state = next;
      if (next.nudge !== seenNudge) {
        yawTarget += (next.nudge - seenNudge) * 0.6;
        seenNudge = next.nudge;
        idle = 0;
      }
      if (next.reset !== seenReset) {
        seenReset = next.reset;
        zoom = 1;
        yawTarget = Math.round(yawTarget / (Math.PI * 2)) * Math.PI * 2 + 0.5;
        pitchTarget = 0.12;
        if (next.active) face(next.active);
      }
      if (next.active !== seenActive) {
        seenActive = next.active;
        if (next.active) face(next.active);
      }
    },
    drag(dx, dy) {
      yawTarget += dx * 4.2;
      pitchTarget = clamp(pitchTarget + dy * 2.2, -0.9, 0.9);
      idle = 0;
    },
    zoom(delta) {
      zoom = clamp(zoom + delta * 0.0007, 0.55, 1.35);
    },
    resize() {
      distance = fitDistance(camera, 3.75, 3.55) + 1;
    },
    update({ time, dt, px, py, motion, attention }) {
      idle = attention ? 0 : idle + dt;
      if (motion && !state.active && idle > 2) yawTarget += dt * 0.09;
      yaw = damp(yaw, yawTarget, 3.4, dt);
      pitch = damp(pitch, pitchTarget, 3.4, dt);
      globe.rotation.set(pitch + py * -0.05, yaw + px * 0.07, 0, "XYZ");
      const closer = state.active ? 0.84 : 1;
      camera.position.z = damp(camera.position.z || distance, distance * zoom * closer, 3, dt);
      camera.position.y = 0;
      camera.lookAt(0, state.active ? -0.1 : 0, 0);

      hubs.forEach((hub, i) => {
        hub.energy = damp(hub.energy, state.active === hub.id ? 1 : state.active ? -0.55 : 0, 5, dt);
        hub.halo.uniforms.uStrength.value = 0.7 + hub.energy * 0.6;
        hub.dial.uniforms.uStrength.value = 0.5 + hub.energy * 0.6;
        hub.cage.rotation.set(time * 0.15 + i, time * 0.22, 0);
        hub.group.scale.setScalar(1 + Math.max(0, hub.energy) * 0.24);
      });
      stars.forEach((star, i) => {
        const chosen = state.skill === star.name;
        const target = chosen ? 1.5 : state.active === star.hub ? 0.75 : state.active ? 0.05 : 0.35;
        star.energy = damp(star.energy, target, 6, dt);
        star.halo.uniforms.uStrength.value = star.energy;
        star.flow.uniforms.uFlow.value = star.energy * 0.9;
        star.group.scale.setScalar(0.72 + star.energy * 0.42 + Math.sin(time * 1.2 + i) * 0.03);
      });
      bridges.forEach(({ a, b, flow }) => {
        const lit = state.skill === a || state.skill === b;
        flow.uniforms.uFlow.value = damp(flow.uniforms.uFlow.value, lit ? 1.5 : state.active ? 0.12 : 0.34, 5, dt);
      });
    },
    dispose() {},
  };
};

export default createConstellation;
