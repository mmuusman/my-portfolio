import { CatmullRomCurve3, CylinderGeometry, DirectionalLight, Group, Mesh, Object3D, PerspectiveCamera, PlaneGeometry, RingGeometry, Scene, SphereGeometry, TorusGeometry, Vector3, type ShaderMaterial } from "three";
import type { SystemModel } from "@/data/architectures";
import { disposeTree } from "../engine/materials";
import { damp, fitDistance } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { billboard, device, mesh, spin, tube, type Device } from "./parts";
import type { SceneStates } from "./states";

type Pad = { group: Group; device: Device; dial: ShaderMaterial; mark: Mesh; energy: number; home: Vector3 };
type Wire = { from: string; to: string; curve: CatmullRomCurve3; flow: ShaderMaterial; line: Mesh; fault: Mesh; energy: number };

/** A working floor plan: each component stands on a pad and requests travel along the conduits. */
const createArchitecture: SceneFactory<SceneStates["architecture"]> = ({ kit, preset }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  const anchors = new Map<string, Object3D>();
  const light = new DirectionalLight(0xffffff, 1.8);
  light.position.set(-4, 8, 5);
  scene.add(light);

  const world = new Group();
  scene.add(world);
  let state = initial;
  let plan = new Group();
  /** The plan just replaced. Freed once the new one has been drawn, so their shared shader programs are never recompiled. */
  let retired: Group | null = null;
  let drawn = false;
  let pads = new Map<string, Pad>();
  let wires: Wire[] = [];
  let built = "";
  let travel = 0;
  let lastStep = -1;
  let distance = 14;
  let yaw = 0;
  let yawTarget = 0;

  const floor = new Mesh(
    new PlaneGeometry(16, 11),
    kit.shader(/* glsl */ `
      varying vec3 vLocal;
      float grid(vec2 p, float size, float width) {
        vec2 g = abs(fract(p / size - 0.5) - 0.5) / fwidth(p / size);
        return 1.0 - clamp(min(g.x, g.y) - width, 0.0, 1.0);
      }
      void main() {
        float fade = smoothstep(1.0, 0.15, length(vLocal.xy / vec2(6.6, 4.6)));
        float lines = grid(vLocal.xy, 0.5, 0.0) * 0.16 + grid(vLocal.xy, 2.5, 0.25) * 0.3;
        gl_FragColor = paint(mix(uInk, uCyan, 0.55), lines * fade);
      }`),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.09;
  world.add(floor);

  const packet = new Group();
  packet.add(mesh(new SphereGeometry(0.1, 20, 14), kit.cyan), billboard(1.15, kit.halo("cyan", 1.2)));
  world.add(packet);

  function build(system: SystemModel) {
    world.remove(plan);
    if (retired) disposeTree(retired, kit);
    retired = plan;
    drawn = false;
    plan = new Group();
    pads = new Map();
    wires = [];
    anchors.clear();
    built = system.id;
    lastStep = -1;

    for (const node of system.nodes) {
      const group = new Group();
      const home = new Vector3(node.x * 1.28, 0, node.z * 1.18);
      group.position.copy(home);
      const sides = Math.round(64 * preset.detail);
      const dial = kit.dial(48, { inner: 0.86, strength: 0.7 });
      const ring = new Mesh(new RingGeometry(0.86, 1, sides), dial);
      ring.rotation.x = -Math.PI / 2;
      ring.scale.setScalar(0.92);
      ring.position.y = -0.03;
      const mark = mesh(new CylinderGeometry(0.72, 0.72, 0.02, sides), kit.alert, [0, 0.05, 0]);
      const part = device(node.kind, kit);
      part.group.scale.setScalar(0.72);
      part.group.position.y = 0.62;
      const label = new Object3D();
      label.position.set(0, -0.05, 0.98);
      const rim = mesh(new TorusGeometry(0.67, 0.012, 6, sides), kit.metal, [0, 0.036, 0]);
      rim.rotation.x = Math.PI / 2;
      group.add(mesh(new CylinderGeometry(0.66, 0.72, 0.11, sides), kit.body, [0, -0.02, 0]), rim, ring, mark, part.group, label);
      anchors.set(node.id, label);
      pads.set(node.id, { group, device: part, dial, mark, energy: 0, home });
      plan.add(group);
    }

    for (const [from, to] of system.edges) {
      const a = pads.get(from)!.home;
      const b = pads.get(to)!.home;
      const along = b.clone().sub(a).normalize();
      const start = a.clone().addScaledVector(along, 0.74);
      const end = b.clone().addScaledVector(along, -0.74);
      const bend = new Vector3(-along.z, 0, along.x).multiplyScalar(0.16);
      const middle = start.clone().add(end).multiplyScalar(0.5).add(bend).setY(0.1);
      const flow = kit.conduit({ flow: 0.3, density: 1.6 });
      const fault = tube([start, middle, end], 0.045, kit.alert, 32);
      fault.visible = false;
      const line = tube([start, middle, end], 0.035, flow, 32);
      plan.add(line, fault);
      wires.push({ from, to, curve: new CatmullRomCurve3([a.clone().setY(0.16), start.clone().setY(0.16), middle.clone().setY(0.2), end.clone().setY(0.16), b.clone().setY(0.16)]), flow, line, fault, energy: 0.3 });
    }
    world.add(plan);
  }
  build(state.system);

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      state = next;
      if (next.system.id !== built) build(next.system);
    },
    drag(dx) {
      yawTarget = Math.max(-0.7, Math.min(0.7, yawTarget + dx * 2.2));
    },
    resize(width, height) {
      distance = fitDistance(camera, 5.1, width / height < 1.1 ? 3.4 : 3.1);
    },
    update({ time, dt, px, py, motion }) {
      if (retired && drawn) {
        disposeTree(retired, kit);
        retired = null;
      }
      drawn = true;
      const steps = state.system.steps;
      const step = steps[state.step];
      if (state.step !== lastStep) {
        lastStep = state.step;
        travel = 0;
      }
      travel = motion ? Math.min(1, travel + dt / 1.15) : 1;

      const wire = step && wires.find((item) => (item.from === step.from && item.to === step.to) || (item.from === step.to && item.to === step.from));
      if (wire && state.step >= 0) {
        // A call that returns to its sender goes out and back. A hand-off goes one way.
        const returns = steps[state.step + 1]?.from === step.from && !state.blocked;
        const out = returns ? 1 - Math.abs(travel * 2 - 1) : travel;
        const eased = out * out * (3 - 2 * out);
        const t = motion ? eased : 0.5;
        packet.position.copy(wire.curve.getPoint(wire.from === step.from ? t : 1 - t));
        packet.visible = state.moving || travel < 1 || !motion;
      } else packet.visible = false;

      wires.forEach((item) => {
        item.fault.visible = state.faults?.includes(`${item.from}-${item.to}`) ?? false;
        item.line.visible = !item.fault.visible;
        item.energy = damp(item.energy, item === wire ? 1.5 : 0.32, 5, dt);
        item.flow.uniforms.uFlow.value = item.energy;
        item.flow.uniforms.uDir.value = item === wire && step.from !== item.from ? -1 : 1;
      });
      pads.forEach((pad, id) => {
        const lit = id === state.selected || (step && (step.to === id || step.from === id) && state.step >= 0);
        pad.energy = damp(pad.energy, id === state.selected ? 1 : lit ? 0.6 : 0, 6, dt);
        pad.dial.uniforms.uStrength.value = 0.55 + pad.energy * 1.1;
        pad.mark.visible = state.blocked === id;
        pad.device.group.position.y = 0.62 + pad.energy * 0.16 + Math.sin(time * 0.9 + pad.home.x) * 0.025;
        pad.device.group.rotation.y = Math.sin(time * 0.3 + pad.home.z * 3) * 0.16 - 0.1;
        pad.device.group.scale.setScalar(0.72 + pad.energy * 0.09);
      });
      spin([...pads.values()].map((pad) => pad.device), dt);

      yaw = damp(yaw, yawTarget, 6, dt);
      world.rotation.y = yaw + px * 0.07;
      camera.position.set(0, distance * 0.62 + py * 0.3, distance * 0.79);
      camera.lookAt(0, 0.18, 0.12);
    },
    dispose() {
      if (retired) disposeTree(retired, kit);
    },
  };
};

export default createArchitecture;
