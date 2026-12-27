import type { PerspectiveCamera } from "three";

export { seededRandom as seeded } from "@/lib/random";

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent easing toward a target. */
export const damp = (current: number, target: number, speed: number, dt: number) => lerp(current, target, 1 - Math.exp(-speed * dt));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 4);

/** Distance at which a box of the given half-size fills the view. */
export function fitDistance(camera: PerspectiveCamera, halfWidth: number, halfHeight: number) {
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  return Math.max(halfHeight / tan, halfWidth / (tan * camera.aspect));
}
