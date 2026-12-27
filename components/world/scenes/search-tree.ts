import { BufferAttribute, BufferGeometry, DirectionalLight, Group, LineSegments, Mesh, Object3D, PerspectiveCamera, Points, RingGeometry, Scene, SphereGeometry } from "three";
import { DOME, type TreePicture } from "@/lib/algorithms/tree-picture";
import { clamp, damp, fitDistance } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { billboard, mesh } from "./parts";
import type { SceneStates } from "./states";

const STATE = /* glsl */ `
  attribute float aBorn; attribute float aOpened; attribute float aPath;
  uniform float uStep, uPath;
  // 0 before the search met this board, 1 once it did. It grows in over about one step.
  float met() { return clamp(uStep - aBorn + 0.15, 0.0, 1.0); }
  float done() { return clamp(uStep - aOpened + 1.0, 0.0, 1.0); }
`;

/**
 * The boards of one search as a dome. The start is at the top, and each ring
 * down holds the boards one move further away. Every board and link is in two
 * draw calls, and moving through the search only changes one number.
 */
const createSearchTree: SceneFactory<SceneStates["searchtree"]> = ({ kit, renderer }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const light = new DirectionalLight(0xffffff, 1.8);
  light.position.set(-3, 6, 5);
  scene.add(light);
  const table = new Group();
  scene.add(table);

  const uniforms = { uStep: { value: initial.step }, uPath: { value: initial.solved ? 1 : 0 }, uPixels: { value: 900 } };
  const dots = kit.shader(
    /* glsl */ `
    varying vec3 vTint; varying float vGlow;
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float d = length(p);
      // A small lit sphere with a soft halo, so near boards read as solid.
      float ball = smoothstep(0.62, 0.54, d);
      float shade = 0.62 + 0.38 * clamp(dot(normalize(vec3(p.x, -p.y, sqrt(max(0.0, 0.4 - d * d)))), vec3(-0.4, 0.6, 0.7)), 0.0, 1.0);
      float halo = pow(max(0.0, 1.0 - d), 2.2) * vGlow;
      vec4 glow = paint(vTint, halo);
      gl_FragColor = vec4(vTint * shade * ball, ball) + glow * (1.0 - ball);
    }`,
    uniforms,
    {
      vertex: /* glsl */ `
      ${STATE}
      uniform float uPixels; uniform vec3 uCyan, uViolet, uInk;
      varying vec3 vTint; varying float vGlow;
      void main() {
        float here = met(), open = done();
        float now = 1.0 - clamp(abs(uStep - aOpened), 0.0, 1.0);
        float path = aPath * uPath;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float size = mix(0.075, 0.1, open) * mix(1.0, 0.62, uPath * (1.0 - aPath)) + now * 0.1 * (1.0 - uPath) + path * 0.1;
        gl_PointSize = here * size * uPixels / -mv.z;
        vTint = mix(mix(uViolet, uCyan, open), uInk, max(path * 0.8, now * 0.55 * (1.0 - uPath)));
        vGlow = mix(0.12, 0.35, open) + now * 0.6 + path * 0.5;
      }`,
    },
  );
  const links = kit.shader(
    /* glsl */ `
    varying float vHere; varying float vPath;
    void main() {
      gl_FragColor = paint(mix(uViolet, uCyan, max(vPath, 0.45)), vHere * mix(0.3, 1.0, vPath));
    }`,
    uniforms,
    {
      vertex: /* glsl */ `
      ${STATE}
      varying float vHere; varying float vPath;
      void main() {
        vHere = met() * mix(1.0, 0.45 + aPath, uPath); vPath = aPath * uPath;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    },
  );

  const cloud = new Points(new BufferGeometry(), dots);
  const web = new LineSegments(new BufferGeometry(), links);
  cloud.frustumCulled = web.frustumCulled = false;
  web.renderOrder = 1;
  cloud.renderOrder = 2;
  const rings = new Group();
  table.add(rings, web, cloud);

  const start = new Object3D();
  const now = new Object3D();
  const goal = new Object3D();
  const beacon = mesh(new SphereGeometry(0.09, 20, 14), kit.cyan);
  const halo = billboard(0.9, kit.halo("cyan", 0.9));
  now.add(beacon, halo);
  table.add(start, now, goal);
  const anchors = new Map<string, Object3D>([["n:start", start], ["n:now", now], ["n:goal", goal]]);

  let state = initial;
  let drawn: TreePicture | null = null;
  let step = initial.step;
  let yaw = 0.4;
  let yawTarget = 0.4;
  let pitch = 0.62;
  let pitchTarget = 0.62;
  let idle = 0;
  let distance = 9;

  const build = (tree: TreePicture) => {
    drawn = tree;
    cloud.geometry.dispose();
    web.geometry.dispose();
    const points = new BufferGeometry();
    points.setAttribute("position", new BufferAttribute(tree.positions, 3));
    points.setAttribute("aBorn", new BufferAttribute(tree.born, 1));
    points.setAttribute("aOpened", new BufferAttribute(tree.opened, 1));
    points.setAttribute("aPath", new BufferAttribute(tree.onPath, 1));
    cloud.geometry = points;

    const joined = Array.from(tree.parents.keys()).filter((i) => tree.parents[i] >= 0);
    const ends = joined.flatMap((i) => [tree.parents[i], i]);
    // A link belongs to the board it leads to, so both of its ends carry that board's numbers.
    const owner = joined.flatMap((i) => [i, i]);
    const lines = new BufferGeometry();
    lines.setAttribute("position", new BufferAttribute(Float32Array.from(ends.flatMap((i) => [...tree.positions.subarray(i * 3, i * 3 + 3)])), 3));
    for (const [name, values] of [["aBorn", tree.born], ["aOpened", tree.opened], ["aPath", tree.onPath]] as const) lines.setAttribute(name, new BufferAttribute(Float32Array.from(owner, (i) => values[i]), 1));
    web.geometry = lines;

    rings.children.forEach((child) => (child as Mesh).geometry.dispose());
    rings.clear();
    for (let ring = 1; ring <= tree.deepest; ring++) {
      const radius = (ring / tree.deepest) * DOME.radius;
      const hoop = new Mesh(new RingGeometry(radius - 0.006, radius + 0.006, 96), hoopMaterial);
      hoop.rotation.x = -Math.PI / 2;
      hoop.position.y = DOME.height * (0.62 - Math.pow(ring / tree.deepest, 1.7));
      rings.add(hoop);
    }
    start.position.fromArray(tree.positions, 0).y += 0.24;
    const last = tree.onPath.lastIndexOf(1);
    if (last >= 0) goal.position.fromArray(tree.positions, last * 3).y += 0.24;
  };
  const hoopMaterial = kit.shader(/* glsl */ `void main() { gl_FragColor = paint(uInk, 0.16); }`);
  build(initial.tree);

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      if (next.tree !== state.tree) {
        build(next.tree);
        step = next.step;
      }
      state = next;
    },
    drag(dx, dy) {
      yawTarget += dx * 4;
      pitchTarget = clamp(pitchTarget + dy * 1.6, 0.16, 1.35);
      idle = 0;
    },
    resize(_width, height) {
      distance = fitDistance(camera, 3, 2.05) + 0.6;
      uniforms.uPixels.value = (height * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    },
    update({ dt, px, motion, attention }) {
      const tree = drawn!;
      idle = attention ? 0 : idle + dt;
      if (motion && idle > 1.5) yawTarget += dt * 0.07;
      yaw = damp(yaw, yawTarget, 4, dt);
      pitch = damp(pitch, pitchTarget, 4, dt);
      step = motion && Math.abs(state.step - step) < 40 ? damp(step, state.step, 14, dt) : state.step;
      uniforms.uStep.value = step;
      uniforms.uPath.value = damp(uniforms.uPath.value, state.solved ? 1 : 0, 5, dt);
      table.rotation.y = yaw + px * 0.06;

      const open = tree.order[Math.min(tree.order.length - 1, Math.max(0, state.step))] ?? 0;
      now.position.fromArray(tree.positions, open * 3);
      now.visible = !state.solved;
      goal.visible = state.solved;
      camera.position.set(0, Math.sin(pitch) * distance, Math.cos(pitch) * distance);
      camera.lookAt(0, -0.24, 0);
    },
    dispose() {
      rings.children.forEach((child) => (child as Mesh).geometry.dispose());
    },
  };
};

export default createSearchTree;
