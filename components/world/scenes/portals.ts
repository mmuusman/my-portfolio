import { CircleGeometry, DirectionalLight, Group, Mesh, Object3D, PerspectiveCamera, PlaneGeometry, RingGeometry, Scene, TorusGeometry, type ShaderMaterial } from "three";
import { NOISE } from "../engine/materials";
import { clamp, damp, fitDistance, smooth } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { artifactFor, type Artifact } from "./artifacts";
import { mesh, rounded } from "./parts";
import type { SceneStates } from "./states";

const R = 1.5;
const W = 3.3;
const H = 2.06;

type Portal = { slug: string; group: Group; gate: Group; panel: Group; artifact: Artifact; swirl: ShaderMaterial; screen: ShaderMaterial; dial: Mesh; open: number; offset: number };

/** Each project is a gate. The selected one opens: its real interface comes forward and its artifact steps aside. */
const createPortals: SceneFactory<SceneStates["portals"]> = ({ kit, preset, loadTexture, invalidate }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  const anchors = new Map<string, Object3D>();
  const light = new DirectionalLight(0xffffff, 1.8);
  light.position.set(-3, 5, 7);
  scene.add(light);
  const sides = Math.round(128 * preset.detail);
  let state = initial;
  let distance = 12;
  let push = 0;
  let narrow = false;

  const portals: Portal[] = initial.items.map((item, i) => {
    const group = new Group();
    const gate = new Group();
    const swirl = kit.shader(
      /* glsl */ `
      ${NOISE}
      varying vec3 vLocal; uniform float uOpen; uniform float uSeed;
      void main() {
        float r = length(vLocal.xy) / ${R.toFixed(2)};
        float a = atan(vLocal.y, vLocal.x);
        float twist = a * 1.0 + r * 4.2 - uTime * 0.35;
        float bands = noise(vec3(cos(twist) * 1.7, sin(twist) * 1.7, r * 2.2 - uTime * 0.18 + uSeed));
        float arms = smoothstep(0.02, 0.42, bands);
        float edge = smoothstep(1.0, 0.94, r);
        float well = smoothstep(0.0, 0.75, r);
        vec3 color = mix(uViolet, uCyan, smoothstep(0.15, 0.95, r + bands * 0.35));
        gl_FragColor = paint(color, (arms * 0.52 * well + 0.09 + pow(r, 7.0) * 0.4) * edge * mix(1.0, 0.55, uOpen));
      }`,
      { uOpen: { value: 0 }, uSeed: { value: i * 5.3 } },
    );
    const dial = new Mesh(new RingGeometry(0.885, 1, sides), kit.dial(80, { inner: 0.885, strength: 0.75, tone: i % 2 }));
    dial.scale.setScalar(R * 1.2);
    gate.add(new Mesh(new CircleGeometry(R, sides), swirl), mesh(new TorusGeometry(R, 0.06, 16, sides), kit.metal), mesh(new TorusGeometry(R - 0.075, 0.012, 8, sides), i % 2 ? kit.violet : kit.cyan, [0, 0, 0.03]), dial);

    const panel = new Group();
    const screen = kit.shader(
      /* glsl */ `
      varying vec2 vUv; uniform sampler2D uMap; uniform float uReady; uniform float uOpen; uniform vec2 uCrop;
      float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main() {
        vec2 size = vec2(${W.toFixed(2)}, ${H.toFixed(2)});
        float mask = smoothstep(0.012, -0.004, box((vUv - 0.5) * size, size * 0.5, 0.09));
        vec2 uv = 0.5 + (vUv - 0.5) * uCrop; uv.y += (1.0 - uCrop.y) * 0.5;
        vec3 shot = pow(texture2D(uMap, uv).rgb, vec3(1.0 / 2.2));
        // The capture resolves line by line as the gate opens.
        float line = smoothstep(uOpen * 1.25, uOpen * 1.25 - 0.12, 1.0 - vUv.y);
        vec3 color = mix(uCyan, shot, line);
        gl_FragColor = vec4(color, 1.0) * mask * smoothstep(0.02, 0.4, uOpen) * uReady * max(line, 0.25);
      }`,
      { uMap: { value: null }, uReady: { value: 0 }, uOpen: { value: 0 }, uCrop: { value: { x: 1, y: 1 } } },
      { side: 0 },
    );
    const plate = mesh(rounded(W + 0.12, H + 0.12, 0.08, 0.1, kit), kit.metal, [0, 0, -0.05]);
    panel.add(plate, new Mesh(new PlaneGeometry(W, H), screen));
    if (item.image) {
      void loadTexture(item.image).then((texture) => {
        if (!texture) return;
        const { width, height } = texture.image as { width: number; height: number };
        const ratio = width / height / (W / H);
        screen.uniforms.uCrop.value = ratio > 1 ? { x: 1 / ratio, y: 1 } : { x: 1, y: ratio };
        screen.uniforms.uMap.value = texture;
        screen.uniforms.uReady.value = 1;
        invalidate();
      });
    }

    const artifact = artifactFor(item.slug, kit);
    const label = new Object3D();
    label.position.set(0, -R * 1.2 - 0.12, 0.2);
    group.add(gate, panel, artifact.group, label);
    anchors.set(`p:${item.slug}`, label);
    scene.add(group);
    return { slug: item.slug, group, gate, panel, artifact, swirl, screen, dial, open: 0, offset: i - initial.active };
  });

  const count = portals.length;
  /** Shortest way round the ring of gates. */
  const wrap = (value: number) => ((((value + count / 2) % count) + count) % count) - count / 2;

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      state = next;
    },
    drag(dx) {
      push = clamp(push + dx * 1.4, -0.6, 0.6);
    },
    resize(width, height) {
      narrow = width / height < 1.25;
      distance = narrow ? fitDistance(camera, 1.95, 2.35) : fitDistance(camera, 3.9, 2.3);
    },
    update({ time, dt, px, py, motion }) {
      push = damp(push, 0, 2.4, dt);
      portals.forEach((portal, i) => {
        const solo = state.solo;
        const target = solo ? 0 : wrap(i - state.active);
        // Take the short way when a gate passes behind the camera's back.
        if (Math.abs(target - portal.offset) > count / 2) portal.offset += Math.sign(target - portal.offset) * count;
        portal.offset = damp(portal.offset, target, 4, dt);
        const d = portal.offset + push;
        const away = Math.abs(d);
        const active = solo || i === state.active;
        portal.open = damp(portal.open, active ? 1 : 0, active ? 2.6 : 5, dt);
        const open = smooth(0, 1, portal.open);

        // Gates stand on a turntable, so the far one waits directly behind the open one.
        const angle = clamp((d * Math.PI * 2) / count, -Math.PI, Math.PI);
        portal.group.position.set(Math.sin(angle) * 3.62, 0, (Math.cos(angle) - 1) * 2.3);
        portal.group.rotation.y = clamp(-d * 0.42, -0.9, 0.9) + px * 0.09;
        portal.group.rotation.x = -py * 0.06;
        portal.group.visible = Math.abs(angle) < 2.2 && (!narrow || away < 1.4);

        portal.gate.position.z = -0.35 - open * 0.5;
        portal.gate.scale.setScalar(1 + open * 0.18);
        portal.dial.rotation.z = time * 0.06 * (i % 2 ? -1 : 1) + open * 1.6;
        portal.swirl.uniforms.uOpen.value = open;
        portal.screen.uniforms.uOpen.value = open;
        portal.panel.visible = open > 0.02;
        portal.panel.scale.setScalar(0.24 + 0.76 * open);
        portal.panel.position.z = -0.3 + open * 0.55;
        portal.panel.rotation.y = Math.sin(time * 0.35) * 0.035 * open;

        const { group } = portal.artifact;
        const bob = motion ? Math.sin(time * 0.7 + i) * 0.05 : 0;
        group.position.set(open * (narrow ? 1.05 : 1.62), bob - open * (narrow ? 1.12 : 0.78), 0.15 + open * 0.85);
        group.scale.setScalar(1.18 - open * (narrow ? 0.62 : 0.42));
        portal.artifact.update(time + i * 3, dt);
      });
      camera.position.set(px * 0.25, py * 0.18, distance);
      camera.lookAt(0, 0, 0);
    },
    dispose() {},
  };
};

export default createPortals;
