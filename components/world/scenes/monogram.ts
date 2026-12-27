import { CubicBezierCurve3, CurvePath, Group, LineCurve3, SphereGeometry, TubeGeometry, Vector3, type Material } from "three";
import type { Kit } from "../engine/materials";
import { clamp } from "../engine/math";
import { billboard, mesh } from "./parts";

const at = (x: number, y: number) => new Vector3((x - 32) / 32, (30 - y) / 32, 0);
/** Quarter-ellipse control length for a cubic curve. */
const K = 0.5523;

/**
 * The strokes of components/brand/mark.tsx as 3D curves, in a space two units
 * wide. The cradle's arc is written as two quarter ellipses.
 */
const STROKES: Vector3[][][] = [
  [
    [at(8, 12), at(8, 34)],
    [at(8, 34), at(8, 34 + 22 * K), at(32 - 24 * K, 56), at(32, 56)],
    [at(32, 56), at(32 + 24 * K, 56), at(56, 34 + 22 * K), at(56, 34)],
    [at(56, 34), at(56, 12)],
  ],
  [
    [at(19.5, 40), at(19.5, 16.5)],
    [at(19.5, 16.5), at(32, 30.5)],
    [at(32, 30.5), at(44.5, 16.5)],
    [at(44.5, 16.5), at(44.5, 40)],
  ],
  [
    [at(25, 37.5), at(32, 45.5)],
    [at(32, 45.5), at(39, 37.5)],
  ],
];
const curve = (points: Vector3[]) => (points.length === 2 ? new LineCurve3(points[0], points[1]) : new CubicBezierCurve3(points[0], points[1], points[2], points[3]));

/** The mark in metal and light. `draw` lays its strokes down from start (0) to finish (1). */
export function monogram(kit: Kit, radius = 0.075) {
  const group = new Group();
  const sides = kit.preset.detail > 0.8 ? 14 : 8;
  const materials: Material[] = [kit.metal, kit.cyan, kit.violet];
  const pieces: { set: (t: number) => void }[] = [];
  const core = new Group();
  const glow = kit.halo("violet", 0.7);
  const halo = billboard(1.5, glow);
  halo.position.set(0, -0.36, -0.05);

  STROKES.forEach((stroke, s) => {
    const parent = s === 2 ? core : group;
    stroke.forEach((points, i) => {
      const long = points.length > 2 ? 24 : 1;
      const tube = mesh(new TubeGeometry(curve(points), long, radius, sides, false), materials[s]);
      const caps = [points[0], points.at(-1)!].map((point) => mesh(new SphereGeometry(radius, sides, sides >> 1), materials[s], point.toArray() as [number, number, number]));
      const start = (s + i / stroke.length) / STROKES.length;
      const span = 1 / (STROKES.length * stroke.length);
      const steps = long;
      const indexCount = tube.geometry.index!.count;
      parent.add(tube, ...caps);
      pieces.push({
        set(t) {
          const part = clamp((t - start) / span);
          tube.visible = part > 0;
          // Straight pieces have one ring segment, so they stretch from their start instead.
          if (steps === 1) {
            tube.scale.setScalar(Math.max(part, 0.001));
            tube.position.copy(points[0]).multiplyScalar(1 - part);
          } else tube.geometry.setDrawRange(0, Math.ceil((part * indexCount) / (sides * 6)) * sides * 6);
          caps[0].visible = part > 0;
          caps[1].visible = part >= 1;
        },
      });
    });
  });
  group.add(core, halo);
  return {
    group,
    draw(t: number) {
      pieces.forEach((piece) => piece.set(t));
      halo.visible = t > 0.7;
    },
    update(time: number) {
      core.position.z = 0.05 + Math.sin(time * 1.1) * 0.05;
      glow.uniforms.uStrength.value = 0.55 + Math.sin(time * 1.1) * 0.25;
    },
  };
}

/** Evenly spread points on the mark, for particles. */
export function sampleMonogram(count: number, random: () => number, thickness: number) {
  const strokes = STROKES.map((stroke) => {
    const path = new CurvePath<Vector3>();
    stroke.forEach((points) => path.add(curve(points)));
    return path;
  });
  const lengths = strokes.map((stroke) => stroke.getLength());
  const total = lengths.reduce((sum, length) => sum + length, 0);
  // Looking curves up once and jittering is far cheaper than measuring every particle.
  const table = strokes.map((stroke) => stroke.getSpacedPoints(160));
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    let pick = random() * total;
    let s = 0;
    while (s < lengths.length - 1 && pick > lengths[s]) pick -= lengths[s++];
    const row = table[s];
    const f = random() * (row.length - 1);
    const a = row[Math.floor(f)];
    const b = row[Math.min(row.length - 1, Math.floor(f) + 1)];
    const angle = random() * Math.PI * 2;
    const r = Math.sqrt(random()) * thickness;
    const t = f % 1;
    points[i * 3] = a.x + (b.x - a.x) * t + Math.cos(angle) * r;
    points[i * 3 + 1] = a.y + (b.y - a.y) * t + Math.sin(angle) * r;
    points[i * 3 + 2] = (random() - 0.5) * thickness * 2 + (s - 1) * 0.06;
  }
  return points;
}
