import { Color, CylinderGeometry, DirectionalLight, Group, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, Quaternion, Scene, SphereGeometry, Vector3 } from "three";
import { palette } from "../engine/materials";
import { clamp, damp, fitDistance } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import type { SceneStates } from "./states";

const UP = new Vector3(0, 1, 0);

/**
 * A small feed-forward network drawn from live values. Link thickness is the size
 * of a weight, its colour is the sign, and a neuron's glow is its activation.
 */
const createNetwork: SceneFactory<SceneStates["network"]> = ({ kit, preset }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const anchors = new Map<string, Object3D>();
  const light = new DirectionalLight(0xffffff, 2);
  light.position.set(-3, 5, 7);
  const world = new Group();
  scene.add(light, world);

  let state = initial;
  let yaw = -0.36;
  let yawTarget = -0.36;
  let distance = 12;
  const { sizes } = initial;
  const gapX = 1.95;
  const at = (layer: number, index: number) => {
    const rows = sizes[layer];
    return new Vector3((layer - (sizes.length - 1) / 2) * gapX, ((rows - 1) / 2 - index) * 0.84, rows > 2 ? Math.sin((index / (rows - 1)) * Math.PI) * 0.5 : 0);
  };

  const neurons = sizes.flatMap((count, layer) => Array.from({ length: count }, (_, index) => ({ layer, index, position: at(layer, index), value: 0 })));
  const links = sizes.slice(1).flatMap((count, layer) =>
    Array.from({ length: count }, (_, to) => Array.from({ length: sizes[layer] }, (_, from) => ({ layer, from, to, a: at(layer, from), b: at(layer + 1, to), weight: 0 }))).flat(),
  );

  const neuronMaterial = kit.own(new MeshStandardMaterial({ metalness: 0.35, roughness: 0.28 }));
  const linkMaterial = kit.own(new MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }));
  const pulseMaterial = kit.own(new MeshBasicMaterial({ toneMapped: false }));
  const round = Math.round(28 * preset.detail);
  const balls = new InstancedMesh(new SphereGeometry(0.24, round, round), neuronMaterial, neurons.length);
  const rods = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6, 1), linkMaterial, links.length);
  const pulses = new InstancedMesh(new SphereGeometry(0.035, 8, 6), pulseMaterial, links.length);
  world.add(rods, balls, pulses);

  sizes.forEach((rows, layer) => {
    const label = new Object3D();
    label.position.set((layer - (sizes.length - 1) / 2) * gapX, -(rows - 1) * 0.42 - 0.62, 0);
    world.add(label);
    anchors.set(`layer-${layer}`, label);
  });

  const colors = { positive: new Color(), negative: new Color(), rest: new Color(), mix: new Color() };
  const matrix = new Matrix4();
  const turn = new Quaternion();
  const size = new Vector3();
  const along = new Vector3();
  const place = (scale: number, position: Vector3) => matrix.makeScale(scale, scale, scale).setPosition(position);

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      state = next;
    },
    theme(dark) {
      const tones = dark ? palette.dark : palette.light;
      colors.positive.setHex(tones.cyan);
      colors.negative.setHex(tones.violet);
      colors.rest.setHex(dark ? 0x2a3448 : 0xc4cddb);
    },
    drag(dx) {
      yawTarget = clamp(yawTarget + dx * 3, -1.1, 1.1);
    },
    resize() {
      distance = fitDistance(camera, 3.6, 2.75);
    },
    update({ time, dt, px, py, motion }) {
      yaw = damp(yaw, yawTarget, 5, dt);
      world.rotation.set(0.08 - py * 0.08, yaw + px * 0.12 + (motion ? Math.sin(time * 0.25) * 0.05 : 0), 0);
      camera.position.set(0, 0.25, distance);
      camera.lookAt(0, -0.12, 0);

      neurons.forEach((neuron, i) => {
        neuron.value = damp(neuron.value, state.activations[neuron.layer]?.[neuron.index] ?? 0, 6, dt);
        const strength = clamp(Math.abs(neuron.value));
        balls.setMatrixAt(i, place(0.8 + strength * 0.42, neuron.position));
        balls.setColorAt(i, colors.mix.copy(colors.rest).lerp(neuron.value >= 0 ? colors.positive : colors.negative, 0.12 + strength * 0.88));
      });
      links.forEach((link, i) => {
        link.weight = damp(link.weight, state.weights[link.layer]?.[link.to]?.[link.from] ?? 0, 6, dt);
        const strength = clamp(Math.abs(link.weight) / 3);
        along.copy(link.b).sub(link.a);
        const length = along.length();
        turn.setFromUnitVectors(UP, along.normalize());
        const radius = 0.004 + strength * 0.032;
        rods.setMatrixAt(i, matrix.compose(size.copy(link.a).add(link.b).multiplyScalar(0.5), turn, new Vector3(radius, length, radius)));
        const tone = link.weight >= 0 ? colors.positive : colors.negative;
        rods.setColorAt(i, colors.mix.copy(colors.rest).lerp(tone, 0.25 + strength * 0.75));
        const source = clamp(Math.abs(state.activations[link.layer]?.[link.from] ?? 0));
        const t = (time * 0.45 + link.from * 0.13 + link.to * 0.07) % 1;
        pulses.setMatrixAt(i, place(motion ? source * (0.5 + strength) * 1.5 : 0, size.copy(link.a).lerp(link.b, t)));
        pulses.setColorAt(i, tone);
      });
      for (const item of [balls, rods, pulses]) {
        item.instanceMatrix.needsUpdate = true;
        if (item.instanceColor) item.instanceColor.needsUpdate = true;
      }
    },
    dispose() {
      for (const material of [neuronMaterial, linkMaterial, pulseMaterial]) kit.release(material);
    },
  };
};

export default createNetwork;
