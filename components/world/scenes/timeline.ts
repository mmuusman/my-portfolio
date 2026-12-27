import { CatmullRomCurve3, CylinderGeometry, DirectionalLight, Group, InstancedMesh, Matrix4, Mesh, Object3D, OctahedronGeometry, PerspectiveCamera, Quaternion, RingGeometry, Scene, SphereGeometry, TubeGeometry, Vector3, type ShaderMaterial } from "three";
import type { MilestoneKind } from "@/data/timeline";
import type { Kit } from "../engine/materials";
import { damp, fitDistance } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { billboard, mesh, rounded } from "./parts";
import type { SceneStates } from "./states";

const GAP = 1.5;
const TURN = 1.18;
const R = 1.05;

/** Work is a machined block, education a cut stone, a certification a struck medal. */
function marker(kind: MilestoneKind, kit: Kit) {
  const group = new Group();
  if (kind === "work") {
    group.add(mesh(rounded(0.46, 0.46, 0.46, 0.07, kit), kit.metal), mesh(rounded(0.47, 0.06, 0.47, 0.02, kit), kit.cyan));
  } else if (kind === "education") {
    group.add(mesh(new OctahedronGeometry(0.36, 0), kit.metal), mesh(new OctahedronGeometry(0.16, 0), kit.violet, [0, 0, 0.26]));
  } else {
    const medal = mesh(new CylinderGeometry(0.32, 0.32, 0.09, 40), kit.metal);
    medal.rotation.x = Math.PI / 2;
    const face = mesh(new CylinderGeometry(0.2, 0.2, 0.1, 6), kit.cyan);
    face.rotation.x = Math.PI / 2;
    group.add(medal, face);
  }
  return group;
}

/** Milestones on a helix. The chosen one always turns to face the visitor. */
const createTimeline: SceneFactory<SceneStates["timeline"]> = ({ kit, preset }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  const anchors = new Map<string, Object3D>();
  const light = new DirectionalLight(0xffffff, 1.9);
  light.position.set(-3, 4, 7);
  scene.add(light);
  let state = initial;
  let position = initial.active;
  let turnBy = 0;
  let distance = 10;
  let wide = false;

  const column = new Group();
  const frame = new Group();
  frame.add(column);
  scene.add(frame);

  const count = initial.items.length;
  const at = (t: number, strand = 0, radius = R) => new Vector3(Math.sin(t * TURN + strand) * radius, -t * GAP, Math.cos(t * TURN + strand) * radius);
  const sample = (strand: number) => Array.from({ length: (count + 3) * 8 }, (_, i) => at(i / 8 - 2, strand));
  const segments = Math.round((count + 3) * 26 * preset.detail);
  const lead = kit.conduit({ flow: 0.9, density: count * 0.8 });
  column.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(sample(0)), segments, 0.03, 8), lead));
  column.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(sample(Math.PI)), segments, 0.022, 8), kit.metal));

  // Rungs join the two strands.
  const rungCount = (count + 2) * 5;
  const rungs = new InstancedMesh(new CylinderGeometry(0.008, 0.008, 1, 5), kit.body, rungCount);
  const up = new Vector3(0, 1, 0);
  for (let i = 0; i < rungCount; i++) {
    const t = i / 5 - 1.5;
    const a = at(t);
    const b = at(t, Math.PI);
    const turn = new Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize());
    rungs.setMatrixAt(i, new Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), turn, new Vector3(1, R * 2, 1)));
  }
  column.add(rungs);

  const nodes = initial.items.map((item, i) => {
    const group = new Group();
    group.position.copy(at(i, 0, R));
    const body = marker(item.kind, kit);
    const halo = kit.halo(item.kind === "education" ? "violet" : "cyan", 0.4);
    const dialMaterial: ShaderMaterial = kit.dial(36, { inner: 0.86, strength: 0.4, tone: item.kind === "education" ? 1 : 0 });
    const dial = new Mesh(new RingGeometry(0.86, 1, 64), dialMaterial);
    dial.scale.setScalar(0.62);
    const label = new Object3D();
    group.add(body, billboard(1.9, halo), dial, label);
    anchors.set(`t:${item.id}`, label);
    column.add(group);
    return { group, body, halo, dialMaterial, dial, label };
  });
  // The rail runs on past the latest entry: the next one is not written yet.
  const next = mesh(new SphereGeometry(0.07, 20, 14), kit.violet, at(-1).toArray() as [number, number, number]);
  next.add(billboard(0.8, kit.halo("violet", 0.8)));
  column.add(next);

  return {
    scene,
    camera,
    anchors,
    setState(value) {
      state = value;
    },
    drag(dx) {
      turnBy += dx * 3;
    },
    resize(width, height) {
      wide = width / height > 1.5;
      distance = wide ? fitDistance(camera, 4.2, 1.75) : fitDistance(camera, 1.9, 3);
    },
    update({ time, dt, px, py, motion }) {
      position = damp(position, state.active, 3.2, dt);
      turnBy = damp(turnBy, 0, 1.6, dt);
      column.position.y = position * GAP;
      column.rotation.y = -position * TURN + px * 0.18 + turnBy + (motion ? Math.sin(time * 0.3) * 0.07 : 0);
      frame.rotation.z = wide ? Math.PI / 2 : 0;
      camera.position.set(0, py * 0.3, distance);
      camera.lookAt(0, 0, 0);

      nodes.forEach((node, i) => {
        const near = Math.max(0, 1 - Math.abs(i - position));
        node.group.scale.setScalar(0.74 + near * 0.55);
        node.halo.uniforms.uStrength.value = 0.25 + near * 0.9;
        node.dialMaterial.uniforms.uStrength.value = 0.2 + near * 0.9;
        // Undo the column's turn so each marker and its dial stay readable.
        node.group.rotation.y = -column.rotation.y;
        node.body.rotation.set(0.32 + Math.sin(time * 0.5 + i) * 0.1, time * 0.35 + i, 0);
        node.dial.rotation.z = time * 0.1 + i;
        // Below the marker on screen, whichever way the helix lies.
        node.label.position.set(wide ? -0.86 : 0, wide ? 0 : -0.86, 0.1);
      });
    },
    dispose() {},
  };
};

export default createTimeline;
