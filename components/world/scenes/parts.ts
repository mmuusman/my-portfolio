import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  EdgesGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  Object3D,
  PlaneGeometry,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { NodeKind } from "@/data/architectures";
import type { Kit } from "../engine/materials";

const UP = new Vector3(0, 1, 0);

export const mesh = (geometry: ConstructorParameters<typeof Mesh>[0], material: Material, position: [number, number, number] = [0, 0, 0]) => {
  const object = new Mesh(geometry, material);
  object.position.set(...position);
  return object;
};

export const rounded = (w: number, h: number, d: number, radius: number, kit: Kit) => new RoundedBoxGeometry(w, h, d, kit.preset.detail > 0.8 ? 4 : 2, radius);

/** A geodesic frame built from real struts and joints, drawn in two calls. */
export function lattice(radius: number, detail: number, thickness: number, struts: Material, joints: Material, keep: (mid: Vector3) => boolean = () => true) {
  const base = new IcosahedronGeometry(radius, detail);
  const edges = new EdgesGeometry(base, 0.1);
  const points = edges.getAttribute("position");
  const matrices: Matrix4[] = [];
  const nodes = new Map<string, Vector3>();
  const a = new Vector3();
  const b = new Vector3();
  for (let i = 0; i < points.count; i += 2) {
    a.fromBufferAttribute(points, i);
    b.fromBufferAttribute(points, i + 1);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    if (!keep(mid)) continue;
    const length = a.distanceTo(b);
    const turn = new Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize());
    matrices.push(new Matrix4().compose(mid, turn, new Vector3(1, length, 1)));
    for (const v of [a, b]) nodes.set(v.toArray().map((n) => n.toFixed(2)).join(), v.clone());
  }
  base.dispose();
  edges.dispose();
  const group = new Group();
  const bars = new InstancedMesh(new CylinderGeometry(thickness, thickness, 1, 6, 1), struts, matrices.length);
  matrices.forEach((matrix, i) => bars.setMatrixAt(i, matrix));
  const balls = new InstancedMesh(new SphereGeometry(thickness * 2.6, 10, 8), joints, nodes.size);
  [...nodes.values()].forEach((v, i) => balls.setMatrixAt(i, new Matrix4().makeTranslation(v)));
  group.add(bars, balls);
  return group;
}

/** Tube through a set of points, for conduits and rails. */
export const tube = (points: Vector3[], radius: number, material: Material, segments = 48, tension = 0.5) =>
  new Mesh(new TubeGeometry(new CatmullRomCurve3(points, false, "catmullrom", tension), segments, radius, 8, false), material);

export const billboard = (size: number, material: Material) => {
  const plane = new Mesh(new PlaneGeometry(size, size), material);
  plane.onBeforeRender = (_renderer, _scene, camera) => {
    plane.quaternion.copy(camera.quaternion);
    const parent = plane.parent;
    if (parent) plane.quaternion.premultiply(parent.getWorldQuaternion(new Quaternion()).invert());
    plane.updateMatrixWorld();
  };
  return plane;
};

type Spin = { object: Object3D; axis: "x" | "y" | "z"; speed: number };
export type Device = { group: Group; spins: Spin[] };

/** The physical form of each kind of component. About one unit across. */
export function device(kind: NodeKind, kit: Kit): Device {
  const group = new Group();
  const spins: Spin[] = [];
  const add = (...objects: Object3D[]) => group.add(...objects);

  if (kind === "frontend" || kind === "client") {
    // Layered interface panels, or a single handheld screen.
    const layers = kind === "frontend" ? 3 : 1;
    const [w, h] = kind === "frontend" ? [1.05, 0.72] : [0.52, 0.94];
    for (let i = 0; i < layers; i++) {
      const z = (i - (layers - 1) / 2) * 0.26;
      const shift = (i - (layers - 1) / 2) * 0.12;
      add(mesh(rounded(w, h, 0.045, 0.05, kit), i === 0 ? kit.metal : kit.body, [shift, shift, z]));
      add(mesh(new PlaneGeometry(w * 0.9, h * 0.86), kit.film(i === 1 ? "violet" : "cyan", 0.9), [shift, shift, z + 0.03]));
    }
    const front = (layers - 1) * 0.13;
    const bars: [number, number, number][] = kind === "frontend" ? [[0.44, 0.2, -0.18], [0.62, 0.05, -0.09], [0.3, -0.1, -0.25]] : [[0.3, 0.26, 0], [0.3, 0.14, 0], [0.18, 0.02, -0.06]];
    bars.forEach(([length, y, x], i) => add(mesh(new BoxGeometry(length, 0.045, 0.03), i === 1 ? kit.violet : kit.cyan, [x + front * 0.45, y + front * 0.45, front + 0.06])));
  } else if (kind === "server" || kind === "gateway" || kind === "service") {
    // Stacked rack units with status lights.
    const units = kind === "gateway" ? 2 : 3;
    for (let i = 0; i < units; i++) {
      const y = (i - (units - 1) / 2) * 0.32;
      add(mesh(rounded(0.98, 0.25, 0.66, 0.06, kit), i % 2 ? kit.metal : kit.body, [0, y, 0]));
      for (let k = 0; k < 4; k++) add(mesh(new BoxGeometry(0.05, 0.05, 0.02), k === 3 && kind !== "service" ? kit.violet : kit.cyan, [-0.36 + k * 0.1, y, 0.34]));
      add(mesh(new BoxGeometry(0.3, 0.03, 0.02), kit.metal, [0.28, y, 0.34]));
    }
    if (kind === "gateway") {
      const gate = mesh(new TorusGeometry(0.72, 0.035, 10, Math.round(64 * kit.preset.detail)), kit.metal);
      gate.rotation.y = Math.PI / 2;
      add(gate);
      spins.push({ object: gate, axis: "x", speed: 0.5 });
    }
  } else if (kind === "database") {
    const sides = Math.round(56 * kit.preset.detail);
    for (let i = 0; i < 3; i++) {
      const y = (i - 1) * 0.31;
      add(mesh(new CylinderGeometry(0.52, 0.52, 0.22, sides), i === 1 ? kit.metal : kit.body, [0, y, 0]));
      const seam = mesh(new TorusGeometry(0.525, 0.016, 6, sides), i === 1 ? kit.violet : kit.cyan, [0, y + 0.02, 0]);
      seam.rotation.x = Math.PI / 2;
      add(seam);
    }
  } else if (kind === "auth") {
    // A lock: ring around a hexagonal bolt.
    const ring = mesh(new TorusGeometry(0.52, 0.09, 14, Math.round(56 * kit.preset.detail)), kit.metal);
    const inner = mesh(new TorusGeometry(0.34, 0.025, 8, 6), kit.violet);
    const bolt = mesh(new CylinderGeometry(0.22, 0.22, 0.3, 6), kit.body);
    bolt.rotation.x = Math.PI / 2;
    add(ring, inner, bolt, mesh(new SphereGeometry(0.09, 16, 12), kit.cyan, [0, 0, 0.17]));
    spins.push({ object: inner, axis: "z", speed: 0.6 });
  } else {
    // A lit core inside a geodesic cage.
    const cage = lattice(0.62, 1, 0.014, kit.metal, kit.cyan);
    add(cage, mesh(new IcosahedronGeometry(0.27, 2), kit.violet), billboard(1.7, kit.halo("violet", 0.8)));
    spins.push({ object: cage, axis: "y", speed: 0.4 });
  }
  return { group, spins };
}

export const spin = (devices: Device[], dt: number) => {
  if (dt > 1) return;
  for (const { spins } of devices) for (const { object, axis, speed } of spins) object.rotation[axis] += speed * dt;
};
