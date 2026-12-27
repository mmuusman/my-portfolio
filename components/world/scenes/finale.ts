import { DirectionalLight, ExtrudeGeometry, Group, Mesh, Object3D, PerspectiveCamera, PlaneGeometry, PointLight, Scene, type BufferGeometry } from "three";
import { nameLines, setLines } from "../engine/lettering";
import { clamp, damp, fitDistance, seeded } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import type { SceneStates } from "./states";

type Piece = { mesh: Mesh; x: number; y: number; away: [number, number, number]; spin: [number, number, number]; delay: number; scatter: number; lift: number };

/** The name as an extruded sculpture. It can come apart into particles and reassemble. */
const createFinale: SceneFactory<SceneStates["finale"], { burst: number }> = ({ kit, preset, emit }, initial) => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 80);
  const anchors = new Map<string, Object3D>();
  const key = new DirectionalLight(0xffffff, 2.1);
  key.position.set(-2, 4, 6);
  const torch = new PointLight(0xffffff, 0, 9, 1.4);
  scene.add(key, torch);
  // The letter faces glow a little, because metal at the edges has nothing bright to reflect.
  const face = kit.metal.clone();
  face.emissive.setHex(0x56b9d8);
  kit.onTheme((dark) => {
    torch.color.setHex(dark ? 0x8feaff : 0xffffff);
    face.color.copy(kit.metal.color);
    face.emissiveIntensity = dark ? 0.3 : 0;
  });

  const sculpture = new Group();
  scene.add(sculpture);
  const floor = new Mesh(
    new PlaneGeometry(2, 2),
    kit.shader(/* glsl */ `
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float line = exp(-abs(p.y) * 60.0) * smoothstep(1.0, 0.1, abs(p.x));
        float pool = exp(-p.y * p.y * 9.0) * smoothstep(1.0, 0.0, abs(p.x)) * 0.16;
        gl_FragColor = paint(mix(uCyan, uViolet, vUv.x), line * 0.7 + pool);
      }`),
  );
  scene.add(floor);

  let state = initial;
  let pieces: Piece[] = [];
  let geometries: BufferGeometry[] = [];
  let lines = 0;
  let half = { w: 4, h: 1 };
  let distance = 12;
  let intro = 0;

  function build(count: number, aspect: number) {
    lines = count;
    sculpture.clear();
    geometries.forEach((geometry) => geometry.dispose());
    geometries = [];
    const layout = setLines(nameLines(aspect));
    half = { w: layout.width / 2, h: layout.height / 2 };
    const random = seeded(41);
    // One geometry per distinct letter, reused wherever that letter repeats.
    const known = new Map<string, BufferGeometry>();
    pieces = layout.letters.map((letter, i) => {
      let geometry = known.get(letter.char);
      if (!geometry) {
        geometry = new ExtrudeGeometry(letter.shapes, { depth: 0.2, bevelEnabled: true, bevelSize: 0.011, bevelThickness: 0.018, bevelSegments: preset.detail > 0.8 ? 4 : 2, curveSegments: preset.detail > 0.8 ? 14 : 7 });
        geometry.translate(-letter.width / 2, -0.34, -0.1);
        known.set(letter.char, geometry);
        geometries.push(geometry);
      }
      const piece = new Mesh(geometry, [face, kit.body]);
      sculpture.add(piece);
      return {
        mesh: piece,
        x: letter.x + letter.width / 2,
        y: letter.y + 0.34,
        away: [(random() - 0.5) * half.w * 1.5, (random() - 0.5) * 2.4, (random() - 0.5) * 3 - 0.6],
        spin: [(random() - 0.5) * 5, (random() - 0.5) * 5, (random() - 0.5) * 3],
        delay: i * 0.03,
        scatter: 0,
        lift: 0,
      };
    });
  }
  build(nameLines(3.5).length, 3.5);

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      if (next.scattered !== state.scattered) emit({ burst: next.scattered ? 1 : 0 });
      state = next;
    },
    resize(width, height) {
      const aspect = width / height;
      if (nameLines(aspect).length !== lines) build(nameLines(aspect).length, aspect);
      distance = fitDistance(camera, half.w * 1.08, half.h * 1.5) + 0.3;
      floor.scale.set(half.w * 1.05, half.h * 0.9 + 0.3, 1);
      floor.position.set(0, -half.h - 0.12, -0.35);
    },
    update({ time, dt, px, py, scroll, motion }) {
      intro = motion ? Math.min(1, intro + (scroll > -0.75 ? dt / 1.6 : 0)) : 1;
      const lx = px * half.w * 1.05;
      const ly = py * half.h * 1.3;
      const lit = px !== 0 || py !== 0 ? 1 : 0;
      torch.position.set(lit ? lx : Math.sin(time * 0.4) * half.w, lit ? ly : half.h, 0.85);
      torch.intensity = damp(torch.intensity, lit ? 9 : 5, 4, dt);

      pieces.forEach((piece, i) => {
        const target = state.scattered ? 1 : 1 - clamp(intro * 2 - piece.delay * 1.4);
        piece.scatter = damp(piece.scatter, target, state.scattered ? 3 : 4, dt);
        const s = piece.scatter;
        // Letters lean toward the light as the pointer passes.
        const near = lit * Math.exp(-((piece.x - lx) ** 2 + (piece.y - ly) ** 2) * 2.2);
        piece.lift = damp(piece.lift, near, 7, dt);
        piece.mesh.position.set(piece.x + piece.away[0] * s, piece.y + piece.away[1] * s + (motion ? Math.sin(time * 0.6 + i * 0.4) * 0.008 : 0), piece.away[2] * s + piece.lift * 0.22);
        piece.mesh.rotation.set(piece.spin[0] * s - piece.lift * 0.12, piece.spin[1] * s + (lx - piece.x) * piece.lift * 0.5, piece.spin[2] * s);
        piece.mesh.scale.setScalar(1 - s * 0.55);
      });
      sculpture.rotation.y = px * 0.09 + (motion ? Math.sin(time * 0.22) * 0.05 : 0);
      sculpture.rotation.x = -py * 0.07;
      camera.position.set(0, 0.12, distance);
      camera.lookAt(0, -0.04, 0);
    },
    dispose() {
      emit({ burst: 0 });
      face.dispose();
      geometries.forEach((geometry) => geometry.dispose());
    },
  };
};

export default createFinale;
