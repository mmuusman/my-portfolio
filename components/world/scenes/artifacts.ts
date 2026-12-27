import { BoxGeometry, CylinderGeometry, Group, IcosahedronGeometry, Mesh, PlaneGeometry, SphereGeometry, TorusGeometry, type Object3D } from "three";
import type { Kit } from "../engine/materials";
import { smooth } from "../engine/math";
import { billboard, lattice, mesh, rounded } from "./parts";

export type Artifact = { group: Group; update: (time: number, dt: number) => void };

/** Rovado: devices orbiting an open delivery crate. */
function market(kit: Kit): Artifact {
  const group = new Group();
  const crate = new Group();
  const wall = 0.045;
  crate.add(
    mesh(rounded(0.92, wall, 0.62, 0.02, kit), kit.body, [0, -0.3, 0]),
    mesh(rounded(0.92, 0.42, wall, 0.02, kit), kit.metal, [0, -0.11, -0.3]),
    mesh(rounded(0.92, 0.3, wall, 0.02, kit), kit.metal, [0, -0.17, 0.3]),
    mesh(rounded(wall, 0.36, 0.62, 0.02, kit), kit.metal, [-0.44, -0.14, 0]),
    mesh(rounded(wall, 0.36, 0.62, 0.02, kit), kit.metal, [0.44, -0.14, 0]),
    mesh(new BoxGeometry(0.5, 0.035, 0.01), kit.cyan, [0, -0.17, 0.33]),
  );
  const laptop = new Group();
  const lid = new Group();
  lid.position.set(0, 0.02, -0.19);
  lid.rotation.x = -0.32;
  lid.add(mesh(rounded(0.6, 0.4, 0.025, 0.02, kit), kit.metal, [0, 0.2, 0]), mesh(new PlaneGeometry(0.54, 0.34), kit.film("cyan", 1.4), [0, 0.2, 0.016]));
  laptop.add(mesh(rounded(0.6, 0.03, 0.4, 0.014, kit), kit.metal), lid);
  const phone = new Group();
  phone.add(mesh(rounded(0.24, 0.46, 0.03, 0.03, kit), kit.body), mesh(new PlaneGeometry(0.2, 0.42), kit.film("violet", 1.5), [0, 0, 0.018]));
  const parcel = new Group();
  parcel.add(mesh(rounded(0.26, 0.22, 0.26, 0.02, kit), kit.body), mesh(new BoxGeometry(0.265, 0.03, 0.265), kit.violet));
  group.add(crate, laptop, phone, parcel);
  return {
    group,
    update(time) {
      laptop.position.set(0, 0.34 + Math.sin(time * 0.8) * 0.035, 0.04);
      laptop.rotation.y = Math.sin(time * 0.35) * 0.35;
      for (const [item, phase] of [[phone, 0], [parcel, Math.PI]] as const) {
        const a = time * 0.42 + phase;
        item.position.set(Math.cos(a) * 0.72, 0.2 + Math.sin(a * 2) * 0.08, Math.sin(a) * 0.5);
        item.rotation.set(0.1, a * 0.7, 0.06);
      }
    },
  };
}

/** This site: a pocket version of the hero's gyroscope. */
function gyroscope(kit: Kit): Artifact {
  const group = new Group();
  const sides = Math.round(96 * kit.preset.detail);
  const rings = [0.66, 0.52, 0.38].map((radius, i) => {
    const ring = new Group();
    ring.add(mesh(new TorusGeometry(radius, 0.034 - i * 0.006, 12, sides), i === 1 ? kit.body : kit.metal));
    for (const side of [-1, 1]) ring.add(mesh(new CylinderGeometry(0.03, 0.03, 0.09, 12), kit.cyan, [0, side * radius, 0]));
    group.add(ring);
    return ring;
  });
  group.add(mesh(new IcosahedronGeometry(0.17, 2), kit.violet), billboard(1.4, kit.halo("violet", 0.9)));
  return {
    group,
    update(time) {
      rings[0].rotation.set(time * 0.3, 0.2, 0);
      rings[1].rotation.set(0.4, time * 0.45, time * 0.1);
      rings[2].rotation.set(time * -0.5, time * 0.25, 0.6);
    },
  };
}

/** Frontend Portfolio: structure, style and behaviour as three separated sheets. */
function sheets(kit: Kit): Artifact {
  const group = new Group();
  const tilt = new Group();
  tilt.rotation.set(-0.5, 0.62, 0.22);
  const planes = [0, 1, 2].map((i) => {
    const sheet = new Group();
    sheet.add(mesh(rounded(0.98, 0.68, 0.02, 0.03, kit), i === 0 ? kit.body : kit.metal));
    if (i > 0) (sheet.children[0] as Mesh).material = kit.film(i === 1 ? "cyan" : "violet", 1.5);
    const rows: [number, number, number][] = i === 0 ? [[0.8, 0.24, 0], [0.36, 0.05, -0.22], [0.36, 0.05, 0.22], [0.8, -0.18, 0]] : i === 1 ? [[0.5, 0.16, -0.12], [0.3, 0, -0.22], [0.4, -0.16, -0.17]] : [[0.22, -0.2, 0.26]];
    rows.forEach(([w, y, x]) => sheet.add(mesh(new BoxGeometry(w, i === 0 ? 0.1 : 0.04, 0.015), i === 0 ? kit.metal : i === 1 ? kit.cyan : kit.violet, [x, y, 0.02])));
    tilt.add(sheet);
    return sheet;
  });
  group.add(tilt);
  return {
    group,
    update(time) {
      const spread = 0.24 + Math.sin(time * 0.6) * 0.07;
      planes.forEach((plane, i) => (plane.position.z = (i - 1) * spread));
      tilt.rotation.y = 0.62 + Math.sin(time * 0.35) * 0.22;
    },
  };
}

/** AI Labs: an 8-puzzle that keeps sliding. Circling the blank twelve times restores the board. */
function slidingTiles(kit: Kit): Artifact {
  const group = new Group();
  const board = new Group();
  board.rotation.set(-0.42, 0.4, 0.06);
  const pitch = 0.37;
  board.add(mesh(rounded(1.22, 1.22, 0.07, 0.05, kit), kit.body, [0, 0, -0.1]));
  const place = (cell: number): [number, number] => [((cell % 3) - 1) * pitch, (1 - Math.floor(cell / 3)) * pitch];
  const tiles = Array.from({ length: 8 }, (_, i) => {
    const tile = new Group();
    tile.add(mesh(rounded(0.34, 0.34, 0.12, 0.045, kit), kit.metal));
    // Dots count the tile's number, as on dice.
    for (let k = 0; k <= i; k++) tile.add(mesh(new SphereGeometry(0.02, 10, 8), i % 2 ? kit.violet : kit.cyan, [((k % 3) - 1) * 0.085, (1 - Math.floor(k / 3)) * 0.085, 0.065]));
    board.add(tile);
    return tile;
  });
  // The blank walks a square loop through the lower-right cells.
  const loop = [8, 7, 4, 5];
  const cells = Array.from({ length: 8 }, (_, i) => i);
  const frames = [cells.slice()];
  for (let step = 0; step < 12; step++) {
    const blank = loop[step % 4];
    const target = loop[(step + 1) % 4];
    const next = frames[step].slice();
    next[next.indexOf(target)] = blank;
    frames.push(next);
  }
  group.add(board);
  return {
    group,
    update(time) {
      const phase = (time * 0.8) % 12;
      const step = Math.floor(phase);
      const t = smooth(0.35, 1, phase - step);
      tiles.forEach((tile, i) => {
        const [ax, ay] = place(frames[step][i]);
        const [bx, by] = place(frames[step + 1][i]);
        tile.position.set(ax + (bx - ax) * t, ay + (by - ay) * t, 0);
      });
      board.rotation.y = 0.4 + Math.sin(time * 0.3) * 0.2;
    },
  };
}

/** Anything without its own artifact. */
function crystal(kit: Kit): Artifact {
  const group = new Group();
  const cage: Object3D = lattice(0.56, 1, 0.013, kit.metal, kit.cyan);
  group.add(cage, mesh(new IcosahedronGeometry(0.26, 0), kit.metal), billboard(1.4, kit.halo("cyan", 0.7)));
  return { group, update: (time) => void cage.rotation.set(time * 0.2, time * 0.3, 0) };
}

const makers: Record<string, (kit: Kit) => Artifact> = {
  rovado: market,
  "my-portfolio": gyroscope,
  "frontend-portfolio": sheets,
  "ai-labs-python": slidingTiles,
};

export const artifactFor = (slug: string, kit: Kit) => (makers[slug] ?? crystal)(kit);
