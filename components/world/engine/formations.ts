import type { FormationId } from "./types";
import { seeded } from "./math";
import { nameLines, sampleLettering, setLines } from "./lettering";

type Generator = (random: () => number, i: number, count: number) => [number, number, number];

const TAU = Math.PI * 2;
const gauss = (random: () => number) => (random() + random() + random() - 1.5) / 1.5;

/** Each formation echoes the scene it belongs to, in a space roughly one unit in radius. */
const generators: Record<Exclude<FormationId, "name">, Generator> = {
  // An accretion disc with a thin outer shell.
  engine(random) {
    const a = random() * TAU;
    if (random() < 0.62) {
      const r = 0.74 + Math.pow(random(), 1.7) * 0.62;
      return [Math.cos(a) * r, gauss(random) * 0.035 + Math.sin(a) * r * 0.32, Math.sin(a) * r * 0.94];
    }
    const z = random() * 2 - 1;
    const r = 1.18 + gauss(random) * 0.16;
    const q = Math.sqrt(1 - z * z);
    return [Math.cos(a) * q * r, z * r * 0.86, Math.sin(a) * q * r];
  },
  // A low bank of dust over the floor plan, with a few columns rising out of it.
  slabs(random) {
    if (random() < 0.3) {
      const k = Math.floor(random() * 9);
      return [((k * 0.618) % 1) * 2.4 - 1.2, random() * 1.1 - 0.5, ((k * 0.382) % 1) * 1.6 - 0.8];
    }
    const x = random() * 2.7 - 1.35;
    const z = random() * 2 - 1;
    return [x, -0.34 + z * 0.3 + gauss(random) * 0.05, z];
  },
  // A hollow sky around the constellation, denser along one tilted belt.
  clusters(random) {
    const a = random() * TAU;
    const belt = random() < 0.45;
    const y = belt ? gauss(random) * 0.12 : random() * 2 - 1;
    const r = 1.08 + gauss(random) * (belt ? 0.09 : 0.16);
    const q = Math.sqrt(Math.max(0, 1 - y * y));
    return [Math.cos(a) * q * r, y * r + (belt ? Math.cos(a) * 0.28 : 0), Math.sin(a) * q * r];
  },
  // A ring that spirals toward its centre.
  vortex(random) {
    const t = Math.pow(random(), 0.55);
    const a = random() * TAU + t * 5;
    const r = 0.35 + t * 0.8;
    return [Math.cos(a) * r, Math.sin(a) * r * 0.82, -(1 - t) * 1.2 + gauss(random) * 0.05];
  },
  // Signal lines flowing left to right behind the network.
  layers(random) {
    const row = Math.floor(random() * 11);
    const x = random() * 3 - 1.5;
    return [x, (row / 10 - 0.5) * 1.7 * (1 - Math.abs(x) * 0.28) + Math.sin(x * 2.6 + row) * 0.07 + gauss(random) * 0.02, gauss(random) * 0.5 - 0.3];
  },
  // Dust drawn into a loose column around the helix.
  helix(random) {
    const t = random() * 2 - 1;
    const a = t * 5.2 + random() * TAU;
    const r = 0.62 + gauss(random) * 0.3;
    return [Math.cos(a) * r, t * 1.35, Math.sin(a) * r];
  },
  // A column of light, wide enough to stay clear of the portrait.
  identity(random) {
    const a = random() * TAU;
    const y = Math.pow(random(), 1.3);
    const r = 0.98 + gauss(random) * 0.12 + y * 0.2;
    return [Math.cos(a) * r, y * 1.9 - 0.86, Math.sin(a) * r];
  },
  // Loose dust across the whole viewport.
  field(random) {
    return [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1];
  },
};

const cache = new Map<string, Float32Array>();

export function formation(id: FormationId, count: number, aspect = 1): Float32Array {
  const lines = id === "name" ? nameLines(aspect) : [];
  const key = `${id}:${count}:${lines.length}`;
  const known = cache.get(key);
  if (known) return known;
  const random = seeded(id.length * 7919 + count);
  let points: Float32Array;
  if (id === "name") {
    points = sampleLettering(setLines(lines), count, random);
  } else {
    points = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) points.set(generators[id](random, i, count), i * 3);
  }
  cache.set(key, points);
  return points;
}

export const clearFormations = () => cache.clear();
