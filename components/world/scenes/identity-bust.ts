import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  Path,
  PlaneGeometry,
  Points,
  RingGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { NOISE } from "../engine/materials";
import { clamp, damp, easeOut, lerp, seeded, smooth } from "../engine/math";
import type { SceneContext } from "../engine/types";
import { monogram, sampleMonogram } from "./monogram";
import { billboard, mesh } from "./parts";

/** World size of the square portrait plane. */
const P = 3.7;
const FRAME = { w: 2.62, h: 3.36 };
export const PLINTH_Y = -2.02;

/** A plate with two large and two small cut corners. */
function plate(w: number, h: number, big: number, small: number) {
  const [x, y] = [w / 2, h / 2];
  return [
    [-x + big, y],
    [x - small, y],
    [x, y - small],
    [x, -y + big],
    [x - big, -y],
    [-x + small, -y],
    [-x, -y + small],
    [-x, y - big],
  ].map(([px, py]) => new Vector2(px, py));
}

function frameGeometry(width: number, depth: number, grow = 0) {
  const shape = new Shape(plate(FRAME.w + grow, FRAME.h + grow, 0.44 + grow * 0.3, 0.13 + grow * 0.3));
  shape.holes.push(new Path(plate(FRAME.w + grow - width * 2, FRAME.h + grow - width * 2, 0.44 + grow * 0.3 - width * 0.55, 0.13 + grow * 0.3 - width * 0.2).reverse()));
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.016, bevelSegments: 2 }).translate(0, 0, -depth / 2);
}

/** Shared by the portrait and its particles, so a patch lifts off exactly where its particles start. */
const DISSOLVE = /* glsl */ `
  float lift(vec2 cell, float grid) {
    float r = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    return mix(cell.y / grid, r, 0.55);
  }
`;

const GRID = { cinematic: 190, balanced: 118 } as const;

/**
 * The identity sculpture: the real photograph, separated from its background,
 * standing in a stack of glass, circuitry and light above a projector. The person
 * is drawn pixel for pixel; only what surrounds them is synthetic.
 */
export function createBust({ kit, preset, loadTexture, invalidate }: Pick<SceneContext, "kit" | "preset" | "loadTexture" | "invalidate">, portraitUrl: string, options: { assemble: boolean }) {
  const group = new Group();
  const layers = new Group();
  layers.position.y = 0.1;
  group.add(layers);
  const segments = Math.round(128 * preset.detail);
  const grid = GRID[preset.tier];
  const shared = { uMap: { value: null as unknown }, uReady: { value: 0 }, uLift: { value: options.assemble ? 1 : 0 }, uFacing: { value: 1 } };

  /* ---------- Photograph ---------- */
  const sheet = new PlaneGeometry(P, P, 24, 1);
  // A shallow curve, like a curved display. Seen from the front it changes nothing.
  const bend = sheet.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < bend.count; i++) bend.setZ(i, -0.045 * bend.getX(i) ** 2);
  const photo = kit.shader(
    /* glsl */ `
    ${DISSOLVE}
    varying vec2 vUv; uniform sampler2D uMap; uniform float uReady, uLift, uFacing;
    void main() {
      vec4 texel = texture2D(uMap, vUv);
      vec3 color = pow(texel.rgb, vec3(1.0 / 2.2));
      // Light catches the outline only. Nothing is added over the face.
      float outside = texture2D(uMap, vUv + vec2(-0.0065, 0.004)).a;
      float other = texture2D(uMap, vUv + vec2(0.0065, 0.004)).a;
      color = mix(color, uCyan, clamp(texel.a - outside, 0.0, 1.0) * 0.42);
      color = mix(color, uViolet, clamp(texel.a - other, 0.0, 1.0) * 0.42);
      vec2 cell = floor(vUv * ${grid.toFixed(1)});
      float held = step(uLift * 1.55, lift(cell, ${grid.toFixed(1)}) + 0.0001);
      float alpha = texel.a * uReady * held * uFacing;
      gl_FragColor = vec4(color * alpha, alpha);
    }`,
    shared as never,
    { side: 0 },
  );
  const person = new Mesh(sheet, photo);
  person.renderOrder = 5;

  /* ---------- Echoes: the silhouette in cyan and violet, a step behind ---------- */
  const echoes = [0, 1].map((i) => {
    const material = kit.shader(
      /* glsl */ `
      varying vec2 vUv; uniform sampler2D uMap; uniform float uReady, uLift, uTone;
      void main() {
        float a = texture2D(uMap, vUv).a;
        float scan = 0.55 + 0.45 * sin(vUv.y * 420.0 - uTime * (2.0 + uTone));
        gl_FragColor = paint(mix(uCyan, uViolet, uTone), a * scan * 0.5 * uReady * (1.0 - uLift));
      }`,
      { ...shared, uTone: { value: i } } as never,
      { side: 0 },
    );
    const echo = new Mesh(sheet, material);
    echo.scale.setScalar(1.012 + i * 0.012);
    echo.renderOrder = 3 - i;
    return echo;
  });

  /* ---------- Particles the photograph can become. Smaller places leave them out. ---------- */
  const random = seeded(4711);
  const total = options.assemble ? grid * grid : 0;
  const home = new Float32Array(total * 3);
  const seeds = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) {
    const [cx, cy] = [i % grid, Math.floor(i / grid)];
    home.set([cx, cy, 0], i * 3);
    seeds.set([random(), random(), random()], i * 3);
  }
  const target = sampleMonogram(total, random, 0.07);
  const dust = new BufferGeometry();
  dust.setAttribute("position", new BufferAttribute(home, 3));
  dust.setAttribute("aTarget", new BufferAttribute(target, 3));
  dust.setAttribute("aSeed", new BufferAttribute(seeds, 3));
  const dustUniforms = { ...shared, uPixels: { value: 1 } };
  const particles = new Points(
    dust,
    kit.shader(
      /* glsl */ `
      varying vec3 vColor; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = smoothstep(1.0, 0.55, d) * vAlpha;
        gl_FragColor = vec4(vColor * a, a);
      }`,
      dustUniforms as never,
      {
        vertex: /* glsl */ `
        ${DISSOLVE}
        attribute vec3 aTarget; attribute vec3 aSeed; uniform sampler2D uMap; uniform float uTime, uLift, uReady, uPixels; uniform vec3 uCyan, uViolet;
        varying vec3 vColor; varying float vAlpha;
        void main() {
          vec2 cell = position.xy;
          vec2 uv = (cell + 0.5) / ${grid.toFixed(1)};
          vec4 texel = texture2D(uMap, uv);
          float start = lift(cell, ${grid.toFixed(1)});
          // Each particle leaves once the lift reaches it, and takes about half of the journey to arrive.
          float t = clamp((uLift * 1.55 - start) / 0.55, 0.0, 1.0);
          t = t * t * (3.0 - 2.0 * t);
          vec3 from = vec3((uv - 0.5) * ${P.toFixed(2)}, 0.0);
          from.z = -0.045 * from.x * from.x;
          vec3 to = aTarget * 1.2 + vec3(0.0, 0.08, 0.25);
          to += vec3(sin(uTime * 0.9 + aSeed.x * 6.28), cos(uTime * 0.8 + aSeed.y * 6.28), sin(uTime * 0.7 + aSeed.z * 6.28)) * 0.018;
          float transit = 4.0 * t * (1.0 - t);
          float swirl = aSeed.x * 6.28 + t * 3.0;
          vec3 p = mix(from, to, t) + vec3(cos(swirl) * 0.8, sin(swirl * 1.3) * 0.45, sin(swirl) * 0.9) * transit * (0.25 + aSeed.y * 0.75);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = max(1.0, uPixels / -mv.z * mix(1.15, 0.55 + aSeed.z * 0.5, t));
          vec3 light = mix(uCyan, uViolet, smoothstep(0.25, 0.75, aSeed.y));
          vColor = mix(pow(texel.rgb, vec3(1.0 / 2.2)), light, smoothstep(0.35, 1.0, t) * 0.88);
          vAlpha = texel.a * uReady * step(0.001, t) * mix(1.0, 0.8, t);
        }`,
        depthTest: false,
      },
    ),
  );
  particles.frustumCulled = false;
  particles.renderOrder = 6;

  /* ---------- Glass, circuitry and frame ---------- */
  const circuit = kit.shader(
    /* glsl */ `
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
    // Each tile carries a straight run or a corner. Traces join across tiles because every tile meets its edges at the middle.
    void main() {
      vec2 grid = vUv * vec2(13.0, 17.0);
      vec2 id = floor(grid), f = fract(grid) - 0.5;
      float h = hash(id);
      float d, along;
      if (h < 0.34) { d = abs(f.x); along = f.y; }
      else if (h < 0.62) { d = abs(f.y); along = f.x; }
      else if (h < 0.9) { vec2 q = f * vec2(hash(id + 3.1) > 0.5 ? 1.0 : -1.0, hash(id + 7.7) > 0.5 ? 1.0 : -1.0); d = abs(q.x + q.y - 0.5) * 0.7071; along = q.x - q.y; }
      else { d = abs(length(f) - 0.2); along = atan(f.y, f.x) * 0.3; }
      float trace = smoothstep(0.055, 0.02, d);
      float wave = fract(along * 0.5 + hash(id.yx) * 3.0 + vUv.y * 1.6 - uTime * 0.16);
      float pulse = smoothstep(0.86, 1.0, wave);
      float inside = smoothstep(0.0, 0.05, vUv.x) * smoothstep(0.0, 0.05, 1.0 - vUv.x) * smoothstep(0.0, 0.04, vUv.y) * smoothstep(0.0, 0.04, 1.0 - vUv.y);
      vec3 color = mix(uCyan, uViolet, smoothstep(0.2, 0.9, vUv.y + (h - 0.5) * 0.4));
      gl_FragColor = paint(color, (trace * (0.2 + pulse * 0.95) + 0.05) * inside);
    }`,
  );
  const board = new Mesh(new PlaneGeometry(FRAME.w - 0.1, FRAME.h - 0.1), circuit);

  const veil = kit.shader(
    /* glsl */ `
    ${NOISE}
    varying vec2 vUv; varying vec3 vNormalV; varying vec3 vView;
    void main() {
      vec2 p = (vUv - vec2(0.5, 0.6)) * vec2(1.0, 1.28);
      float r = length(p);
      float ring = smoothstep(0.004, 0.0, abs(fract(r * 9.0 - uTime * 0.05) - 0.5) / 9.0 - 0.0016);
      float mist = noise(vec3(vUv * 3.0, uTime * 0.12)) * 0.5 + 0.5;
      float rim = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vView))), 2.0);
      vec2 e = smoothstep(vec2(0.0), vec2(0.08), vUv) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - vUv);
      vec3 color = mix(uViolet, uCyan, mist);
      gl_FragColor = paint(color, (ring * 0.32 + mist * mist * 0.2 + rim * 0.3) * e.x * e.y);
    }`,
  );
  const mist = new Mesh(new PlaneGeometry(FRAME.w, FRAME.h), veil);

  const pane = kit.shader(
    /* glsl */ `
    varying vec2 vUv; varying vec3 vNormalV; varying vec3 vView; uniform vec2 uLight;
    void main() {
      vec3 n = normalize(vNormalV), v = normalize(vView);
      float rim = pow(1.0 - abs(dot(n, v)), 1.6);
      // One soft reflection crosses the glass as it turns. It stays off the middle, where the face is.
      float sweep = vUv.x * 0.85 + vUv.y * 0.55 - 0.2 - uLight.x * 0.55;
      float band = smoothstep(0.075, 0.0, abs(sweep)) * 0.16 + smoothstep(0.02, 0.0, abs(sweep - 0.13)) * 0.12;
      float away = smoothstep(0.1, 0.44, length((vUv - vec2(0.5, 0.64)) * vec2(1.0, 1.2)));
      vec2 e = min(vUv, 1.0 - vUv);
      float edge = smoothstep(0.014, 0.0, min(e.x, e.y));
      vec3 color = mix(uCyan, uViolet, vUv.y);
      gl_FragColor = paint(mix(color, vec3(1.0), band), band * away + edge * 0.55 + rim * 0.16);
    }`,
    { uLight: { value: new Vector2() } },
  );
  const glass = new Mesh(new PlaneGeometry(FRAME.w - 0.36, FRAME.h - 0.36), pane);
  glass.renderOrder = 8;

  const frame = new Group();
  frame.add(mesh(frameGeometry(0.075, 0.09), kit.metal), mesh(frameGeometry(0.018, 0.03, -0.17), kit.cyan));
  const rear = new Group();
  const back = new Shape(plate(FRAME.w + 0.12, FRAME.h + 0.12, 0.48, 0.15));
  rear.add(mesh(new ExtrudeGeometry(back, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), kit.body, [0, 0, -0.07]), mesh(frameGeometry(0.05, 0.05, 0.1), kit.metal));
  const mark = monogram(kit);
  mark.group.rotation.y = Math.PI;
  mark.group.position.set(0, 0.12, -0.2);
  mark.group.scale.setScalar(0.92);
  rear.add(mark.group);
  const dial = new Mesh(new RingGeometry(0.93, 1, segments), kit.dial(120, { inner: 0.93, strength: 0.7, tone: 1 }));
  dial.scale.setScalar(1.24);
  dial.position.z = -0.12;
  dial.rotation.y = Math.PI;
  rear.add(dial);

  // Corner brackets float in front of the glass.
  const brackets = new Group();
  for (const [sx, sy] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
    const [x, y] = [(FRAME.w / 2 + 0.1) * sx, (FRAME.h / 2 + 0.1) * sy];
    const accent = sx * sy < 0 ? kit.cyan : kit.metal;
    brackets.add(mesh(new CylinderGeometry(0.017, 0.017, 0.42, 6), accent, [x, y - 0.21 * sy, 0]));
    const bar = mesh(new CylinderGeometry(0.017, 0.017, 0.42, 6), accent, [x - 0.21 * sx, y, 0]);
    bar.rotation.z = Math.PI / 2;
    brackets.add(bar, mesh(new SphereGeometry(0.034, 12, 8), accent, [x, y, 0]));
  }
  // Rails tie the stack together from the rear plate to the brackets.
  const rails = [[-1, -1], [1, 1], [-1, 1], [1, -1]].map(([sx, sy]) => {
    const rail = mesh(new CylinderGeometry(0.012, 0.012, 1, 6).rotateX(Math.PI / 2), kit.metal, [(FRAME.w / 2 + 0.1) * sx, (FRAME.h / 2 + 0.1) * sy, 0]);
    layers.add(rail);
    return rail;
  });
  layers.add(rear, board, mist, frame, echoes[1], echoes[0], person, particles, glass, brackets);

  /* ---------- Projector ---------- */
  const plinth = new Group();
  plinth.position.y = PLINTH_Y;
  const lip = mesh(new TorusGeometry(1.02, 0.022, 8, segments), kit.cyan, [0, 0.06, 0]);
  lip.rotation.x = Math.PI / 2;
  const scale = new Mesh(new RingGeometry(0.8, 1, segments), kit.dial(144, { inner: 0.8, strength: 0.8 }));
  scale.rotation.x = -Math.PI / 2;
  scale.scale.setScalar(1.78);
  plinth.add(
    mesh(new CylinderGeometry(1.02, 1.12, 0.12, segments), kit.metal),
    mesh(new CylinderGeometry(1.3, 1.42, 0.09, segments), kit.body, [0, -0.1, 0]),
    lip,
    scale,
  );
  // A ring of columns that rise and fall like memory being read.
  const barCount = Math.round(84 * preset.detail + 12);
  const bars = new InstancedMesh(new CylinderGeometry(0.018, 0.018, 1, 6).translate(0, 0.5, 0), kit.cyan, barCount);
  const matrix = new Matrix4();
  plinth.add(bars);
  const beam = kit.shader(
    /* glsl */ `
    ${NOISE}
    varying vec2 vUv; varying vec3 vNormalV; varying vec3 vView; uniform float uPower;
    void main() {
      float facing = abs(dot(normalize(vNormalV), normalize(vView)));
      float shaft = noise(vec3(vUv.x * 26.0, vUv.y * 0.9 - uTime * 0.12, uTime * 0.09)) * 0.5 + 0.5;
      float fall = pow(1.0 - vUv.y, 2.1);
      gl_FragColor = paint(mix(uViolet, uCyan, fall), fall * (0.12 + shaft * 0.32) * smoothstep(0.0, 0.7, facing) * uPower);
    }`,
    { uPower: { value: 1 } },
  );
  const cone = new Mesh(new CylinderGeometry(1.85, 0.94, 3.1, segments, 1, true).translate(0, 1.6, 0), beam);
  cone.renderOrder = 2;
  const foot = billboard(4.6, kit.halo("cyan", 0.5));
  plinth.add(cone, foot);
  group.add(plinth);

  void loadTexture(portraitUrl, "/profile.jpg").then((texture) => {
    if (!texture) return;
    shared.uMap.value = texture;
    shared.uReady.value = 1;
    invalidate();
  });

  let spread = options.assemble ? 2.4 : 1;
  let drawn = 0;
  let born = options.assemble ? 0 : 1;

  return {
    group,
    /** Device pixels covered by one world unit at a distance of one, for particle size. */
    setPixels(perUnit: number) {
      dustUniforms.uPixels.value = (perUnit * P) / grid;
    },
    update({ time, dt, px, py, motion }: { time: number; dt: number; px: number; py: number; motion: boolean }, pose: { yaw: number; dissolved: boolean; explode: number }) {
      born = motion ? Math.min(1, born + dt / 2.4) : 1;
      const wantLift = pose.dissolved ? 1 : 0;
      // Constant speed, so the particles set the rhythm themselves.
      const step = motion ? dt / (pose.dissolved ? 1.9 : 1.7) : 1;
      const lift = shared.uLift.value;
      shared.uLift.value = lift < wantLift ? Math.min(wantLift, lift + step) : Math.max(wantLift, lift - step);
      const lifted = shared.uLift.value;
      particles.visible = total > 0 && lifted > 0.002;
      person.visible = lifted < 0.998;

      spread = damp(spread, 1 + pose.explode * 1.25, 3, dt);
      const at = (z: number) => z * spread;
      const front = Math.cos(pose.yaw);
      shared.uFacing.value = smooth(-0.04, 0.16, front);
      rear.position.z = at(-0.78);
      board.position.z = at(-0.6);
      mist.position.z = at(-0.32);
      frame.position.z = at(0);
      echoes[1].position.set(-0.05 - px * 0.03, 0.015, at(0.1));
      echoes[0].position.set(0.045 + px * 0.03, -0.01, at(0.2));
      person.position.set(px * 0.025, 0, at(0.32));
      particles.position.copy(person.position);
      glass.position.set(0, 0, at(0.5));
      pane.uniforms.uLight.value.set(px * 0.8 + pose.yaw * 0.9 + (motion ? Math.sin(time * 0.24) * 0.35 : 0), py);
      brackets.position.z = at(0.64);
      brackets.scale.setScalar(lerp(1.35, 1, easeOut(born)));
      rails.forEach((rail) => {
        rail.scale.z = at(0.64) - at(-0.78);
        rail.position.z = (at(0.64) + at(-0.78)) / 2;
      });

      drawn = damp(drawn, front < 0.35 ? 1 : 0, front < 0.35 ? 1.5 : 4, dt);
      mark.group.visible = front < 0.5;
      mark.draw(clamp(drawn * 1.06));
      mark.update(time);
      dial.rotation.z = time * 0.05;

      scale.rotation.z = -time * 0.04;
      beam.uniforms.uPower.value = easeOut(born) * (0.85 + (motion ? Math.sin(time * 1.3) * 0.08 : 0)) * (1 + lifted * 0.7);
      for (let i = 0; i < barCount; i++) {
        const a = (i / barCount) * Math.PI * 2;
        const wave = Math.sin(a * 3 + time * 0.9) * 0.5 + Math.sin(a * 7 - time * 1.4) * 0.3 + Math.sin(a * 13 + time * 0.5) * 0.2;
        const height = (0.05 + Math.max(0, wave) * 0.26) * easeOut(born);
        bars.setMatrixAt(i, matrix.makeScale(1, height, 1).setPosition(Math.cos(a) * 1.94, -0.06, Math.sin(a) * 1.94));
      }
      bars.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      shared.uMap.value = null;
    },
  };
}
