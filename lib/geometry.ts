/** Flat positions for labels and line art when a scene is not drawing. All values are percentages. */

/** Maps an architecture node's floor position to the drawing, seen from the front and above. */
export const planPoint = (x: number, z: number) => ({ x: 50 + x * 12.6, y: 47 + z * 13.5 });

/** Hubs of the constellation, evenly spaced on an ellipse. */
export function hubPoint(index: number, count: number) {
  const a = (index / count) * Math.PI * 2 - Math.PI / 2;
  return { x: 50 + Math.cos(a) * 34, y: 48 + Math.sin(a) * 36 };
}
