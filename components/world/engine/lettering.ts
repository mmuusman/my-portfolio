import { ShapeGeometry, ShapePath, type Shape } from "three";
import glyphData from "../data/name-glyphs.json";

type Command = [string, ...number[]];
const glyphs = glyphData.glyphs as unknown as Record<string, { advance: number; path: Command[] }>;
const EM = glyphData.unitsPerEm;
export const CAP = glyphData.capHeight / EM;

const cache = new Map<string, Shape[]>();

/** Outlines of one letter of Archivo, in em units, extracted from the site's own font file. */
function shapesFor(char: string): Shape[] {
  const known = cache.get(char);
  if (known) return known;
  const path = new ShapePath();
  for (const [op, ...raw] of glyphs[char].path) {
    const p = raw.map((value) => value / EM);
    if (op === "M") path.moveTo(p[0], p[1]);
    else if (op === "L") path.lineTo(p[0], p[1]);
    else if (op === "Q") path.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    else if (op === "C") path.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
  }
  const shapes = path.toShapes();
  cache.set(char, shapes);
  return shapes;
}

export type Letter = { char: string; shapes: Shape[]; x: number; y: number; width: number };
export type Lettering = { letters: Letter[]; width: number; height: number };

const TRACKING = -0.012;

/** Sets lines of text, centred on the origin, one em per line at the given leading. */
export function setLines(lines: string[], align: "center" | "left" = "center", leading = 0.86): Lettering {
  const measured = lines.map((line) => [...line].reduce((sum, char) => sum + glyphs[char].advance / EM + TRACKING, -TRACKING));
  const width = Math.max(...measured);
  const height = CAP + (lines.length - 1) * leading;
  const letters: Letter[] = [];
  lines.forEach((line, row) => {
    let x = align === "center" ? -measured[row] / 2 : -width / 2;
    const y = height / 2 - CAP - row * leading;
    for (const char of line) {
      const advance = glyphs[char].advance / EM;
      if (char !== " ") letters.push({ char, shapes: shapesFor(char), x, y, width: advance });
      x += advance + TRACKING;
    }
  });
  return { letters, width, height };
}

/** Even random points inside the letters, scaled so the text spans -1 to 1. */
export function sampleLettering(layout: Lettering, count: number, random: () => number) {
  const triangles: number[][] = [];
  const cumulative: number[] = [];
  let total = 0;
  for (const letter of layout.letters) {
    const geometry = new ShapeGeometry(letter.shapes, 4);
    const position = geometry.getAttribute("position");
    const index = geometry.getIndex()!;
    for (let i = 0; i < index.count; i += 3) {
      const [a, b, c] = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
      const t = [a, b, c].flatMap((v) => [position.getX(v) + letter.x, position.getY(v) + letter.y]);
      total += Math.abs((t[2] - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (t[3] - t[1]));
      triangles.push(t);
      cumulative.push(total);
    }
    geometry.dispose();
  }
  const out = new Float32Array(count * 3);
  const scale = 2 / layout.width;
  for (let i = 0; i < count; i++) {
    const target = random() * total;
    let low = 0;
    let high = cumulative.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (cumulative[mid] < target) low = mid + 1;
      else high = mid;
    }
    const t = triangles[low];
    let u = random();
    let v = random();
    if (u + v > 1) [u, v] = [1 - u, 1 - v];
    out[i * 3] = (t[0] + (t[2] - t[0]) * u + (t[4] - t[0]) * v) * scale;
    out[i * 3 + 1] = (t[1] + (t[3] - t[1]) * u + (t[5] - t[1]) * v) * scale;
    out[i * 3 + 2] = (random() - 0.5) * 0.08;
  }
  return out;
}

/** Three lines on tall stages, one on wide ones. */
export const nameLines = (aspect: number) => (aspect > 3 ? ["Mian Muhammad Usman"] : aspect > 1.5 ? ["Mian Muhammad", "Usman"] : ["Mian", "Muhammad", "Usman"]);
