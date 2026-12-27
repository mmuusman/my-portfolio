import { DirectionalLight, Group, Object3D, PerspectiveCamera, Scene, Vector3 } from "three";
import { clamp, damp, fitDistance } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { createNeurons } from "./neurons";
import type { SceneStates } from "./states";

/** The network that visitors train in the lab, layer by layer from left to right. */
const createNetwork: SceneFactory<SceneStates["network"]> = ({ kit }, initial) => {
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
  const neurons = createNeurons(kit, sizes, at);
  world.add(neurons.group);

  sizes.forEach((rows, layer) => {
    const label = new Object3D();
    label.position.set((layer - (sizes.length - 1) / 2) * gapX, -(rows - 1) * 0.42 - 0.62, 0);
    world.add(label);
    anchors.set(`layer-${layer}`, label);
  });

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      state = next;
    },
    theme: neurons.theme,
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
      neurons.update(state, time, dt, motion);
    },
    dispose: neurons.dispose,
  };
};

export default createNetwork;
