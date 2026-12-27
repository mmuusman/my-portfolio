import { layoutTree, type Trace } from "./puzzle";

/** A recorded search in the form that the 3D scene and the static drawing both read. */
export type TreePicture = {
  count: number;
  /** x, y, z for each board. The start sits at the top of a dome and each ring is one move further out. */
  positions: Float32Array;
  parents: Int32Array;
  /** Step at which the board was first met, and the step at which it was opened (a large number when it never was). */
  born: Float32Array;
  opened: Float32Array;
  /** 1 on the solution. */
  onPath: Float32Array;
  order: number[];
  deepest: number;
};

export const NEVER = 1e6;
export const DOME = { radius: 2.7, height: 1.5 };

export function pictureOf(trace: Trace): TreePicture {
  const { points, deepest } = layoutTree(trace.nodes);
  const count = trace.nodes.length;
  const positions = new Float32Array(count * 3);
  points.forEach(({ x, z, ring }, i) => positions.set([x * DOME.radius, DOME.height * (0.62 - Math.pow(ring, 1.7)), z * DOME.radius], i * 3));
  const opened = new Float32Array(count).fill(NEVER);
  trace.order.forEach((node, step) => (opened[node] = step));
  const parents = Int32Array.from(trace.nodes, (node) => node.parent);
  return {
    count,
    positions,
    parents,
    opened,
    born: Float32Array.from(parents, (parent) => (parent < 0 ? -1 : opened[parent])),
    onPath: Float32Array.from(trace.nodes, (_, i) => (trace.path.includes(i) ? 1 : 0)),
    order: trace.order,
    deepest,
  };
}
