import {
  Color,
  CustomBlending,
  DoubleSide,
  InstancedMesh,
  LinearSRGBColorSpace,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  type IUniform,
  type Material,
  type Mesh,
  type Object3D,
  type Side,
} from "three";
import type { Preset } from "./quality";

/** Display-referred colours for custom shaders, which write straight to the canvas. */
const raw = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace);

export const palette = {
  dark: { cyan: 0x4fe3ff, violet: 0x9a86ff, ink: 0xdfe8ff, metal: 0x8b97b0, deep: 0x2a303f },
  light: { cyan: 0x007c9c, violet: 0x5b46d8, ink: 0x1b2434, metal: 0xd4dae6, deep: 0xb4bfd1 },
};

export type SharedUniforms = {
  uTime: IUniform<number>;
  /** 1 in dark mode. Glows add light on dark pages and lay down ink on light ones. */
  uDark: IUniform<number>;
  uCyan: IUniform<Color>;
  uViolet: IUniform<Color>;
  uInk: IUniform<Color>;
};

/** Writes premultiplied colour: additive on dark, normal alpha on light, with no material swap. */
export const OUTPUT = /* glsl */ `
  uniform float uDark;
  vec4 paint(vec3 color, float alpha) {
    alpha = clamp(alpha, 0.0, 1.0);
    return vec4(color * alpha, alpha * mix(1.0, 0.12, uDark));
  }
`;

export const NOISE = /* glsl */ `
  vec3 hash3(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dot(hash3(i), f), dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                   mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                   mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }
`;

const FRESNEL_VERTEX = /* glsl */ `
  varying vec3 vNormalV; varying vec3 vView; varying vec2 vUv; varying vec3 vLocal;
  void main() {
    vUv = uv; vLocal = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export type Kit = ReturnType<typeof createKit>;

/** Materials shared by every scene. Theme changes update them in one place. */
export function createKit(shared: SharedUniforms, preset: Preset) {
  const materials = new Set<Material>();
  const themed: ((dark: boolean) => void)[] = [];
  let isDark = shared.uDark.value === 1;

  const own = <T extends Material>(material: T) => {
    materials.add(material);
    return material;
  };
  const onTheme = (apply: (dark: boolean) => void) => {
    themed.push(apply);
    apply(isDark);
  };

  function shader(fragment: string, uniforms: Record<string, IUniform> = {}, options: { vertex?: string; side?: Side; depthTest?: boolean } = {}) {
    return own(
      new ShaderMaterial({
        uniforms: { ...shared, ...uniforms },
        vertexShader: options.vertex ?? FRESNEL_VERTEX,
        fragmentShader: `uniform float uTime; uniform vec3 uCyan; uniform vec3 uViolet; uniform vec3 uInk;\n${OUTPUT}\n${fragment}`,
        transparent: true,
        depthWrite: false,
        depthTest: options.depthTest ?? true,
        side: options.side ?? DoubleSide,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        premultipliedAlpha: true,
      }),
    );
  }

  /** Anodised metal. The rich version adds clearcoat and thin-film colour. */
  const metal = (() => {
    const material = own(
      preset.richMaterials
        ? new MeshPhysicalMaterial({ metalness: 1, roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.25, iridescence: 0.75, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520 })
        : new MeshStandardMaterial({ metalness: 1, roughness: 0.3 }),
    );
    onTheme((dark) => material.color.setHex(dark ? palette.dark.metal : palette.light.metal));
    return material;
  })();

  /** Matte structural parts, so the bright metal has something to sit against. */
  const body = (() => {
    const material = own(new MeshStandardMaterial({ metalness: 0.55, roughness: 0.48 }));
    onTheme((dark) => material.color.setHex(dark ? palette.dark.deep : palette.light.deep));
    return material;
  })();

  const emissive = (tone: "cyan" | "violet") => {
    const material = own(new MeshStandardMaterial({ metalness: 0.1, roughness: 0.4 }));
    onTheme((dark) => {
      const hex = (dark ? palette.dark : palette.light)[tone];
      material.color.setHex(hex);
      material.emissive.setHex(hex);
      material.emissiveIntensity = dark ? 1.5 : 0.35;
    });
    return material;
  };
  const cyan = emissive("cyan");
  const violet = emissive("violet");
  /** Marks a rejected request. Always paired with a text status in the DOM. */
  const alert = own(new MeshStandardMaterial({ color: 0xff5d4d, emissive: 0xff5d4d, emissiveIntensity: 0.9, roughness: 0.5 }));

  /** Clear edge-lit film for panels and shells. */
  const film = (tone: "cyan" | "violet" | "mix", strength = 1) =>
    shader(
      /* glsl */ `
      varying vec3 vNormalV; varying vec3 vView; varying vec2 vUv; uniform float uStrength; uniform float uMix;
      void main() {
        float rim = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vView))), 2.2);
        vec2 edge = smoothstep(vec2(0.0), vec2(0.035), vUv) * smoothstep(vec2(0.0), vec2(0.035), 1.0 - vUv);
        float border = 1.0 - edge.x * edge.y;
        vec3 color = mix(uCyan, uViolet, uMix < 0.0 ? smoothstep(0.1, 0.9, vUv.y + rim * 0.4) : uMix);
        gl_FragColor = paint(color, (0.07 + rim * 0.55 + border * 0.5) * uStrength);
      }`,
      { uStrength: { value: strength }, uMix: { value: tone === "mix" ? -1 : tone === "violet" ? 1 : 0 } },
    );

  /** Soft halo sprite drawn on a plane that faces the camera. */
  const halo = (tone: "cyan" | "violet", strength = 1) =>
    shader(
      /* glsl */ `
      varying vec2 vUv; uniform float uStrength; uniform float uMix;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = pow(max(0.0, 1.0 - d), 2.6);
        gl_FragColor = paint(mix(uCyan, uViolet, uMix), glow * uStrength * mix(0.34, 0.8, uDark));
      }`,
      { uStrength: { value: strength }, uMix: { value: tone === "violet" ? 1 : 0 } },
    );

  /** A conduit with pulses travelling along its length. uFlow scales brightness, uDir sets direction. */
  const conduit = (options: { flow?: number; tone?: number; density?: number; direction?: number } = {}) =>
    shader(
      /* glsl */ `
      varying vec2 vUv; varying vec3 vNormalV; varying vec3 vView; uniform float uFlow; uniform float uMix; uniform float uDensity; uniform float uDir;
      void main() {
        float travel = fract(vUv.x * uDensity - uTime * 0.32 * uDir);
        float pulse = smoothstep(0.72, 0.97, travel) * (1.0 - smoothstep(0.97, 1.0, travel));
        float facing = abs(dot(normalize(vNormalV), normalize(vView)));
        float ends = smoothstep(0.0, 0.06, vUv.x) * smoothstep(0.0, 0.06, 1.0 - vUv.x);
        vec3 color = mix(uCyan, uViolet, uMix);
        color = mix(color, mix(uInk, vec3(1.0), uDark), pulse * 0.45 * uFlow);
        gl_FragColor = paint(color, (0.2 + 0.18 * uFlow + pulse * uFlow) * (0.45 + 0.55 * facing) * mix(0.4, 1.0, ends));
      }`,
      { uFlow: { value: options.flow ?? 0.6 }, uMix: { value: options.tone ?? 0 }, uDensity: { value: options.density ?? 2 }, uDir: { value: options.direction ?? 1 } },
    );

  /** Flat ring with engraved graduation marks, like the scale on an instrument. */
  const dial = (ticks: number, options: { inner: number; strength?: number; tone?: number; arc?: number }) =>
    shader(
      /* glsl */ `
      varying vec3 vLocal; uniform float uTicks; uniform float uInner; uniform float uStrength; uniform float uMix; uniform float uArc;
      void main() {
        float r = length(vLocal.xy);
        float a = atan(vLocal.y, vLocal.x) / 6.2831853 + 0.5;
        float band = (r - uInner) / (1.0 - uInner);
        float cell = abs(fract(a * uTicks) - 0.5) * 2.0;
        float major = step(0.5, 1.0 - step(0.5, mod(floor(a * uTicks), 8.0)));
        float tick = smoothstep(0.86, 0.95, cell) * step(band, mix(0.45, 0.95, major));
        float rail = smoothstep(0.06, 0.0, abs(band - 0.03));
        float sweep = smoothstep(uArc, uArc - 0.02, fract(a - uTime * 0.03));
        gl_FragColor = paint(mix(uCyan, uViolet, uMix), (tick * 0.75 + rail * 0.55) * mix(0.35, 1.0, sweep) * uStrength);
      }`,
      { uTicks: { value: ticks }, uInner: { value: options.inner }, uStrength: { value: options.strength ?? 1 }, uMix: { value: options.tone ?? 0 }, uArc: { value: options.arc ?? 0.62 } },
    );

  return {
    shared,
    preset,
    metal,
    body,
    cyan,
    violet,
    alert,
    film,
    halo,
    conduit,
    dial,
    shader,
    own,
    onTheme,
    get isDark() {
      return isDark;
    },
    setTheme(dark: boolean) {
      isDark = dark;
      const colors = dark ? palette.dark : palette.light;
      shared.uDark.value = dark ? 1 : 0;
      shared.uCyan.value.copy(raw(colors.cyan));
      shared.uViolet.value.copy(raw(colors.violet));
      shared.uInk.value.copy(raw(colors.ink));
      themed.forEach((apply) => apply(dark));
    },
    release(material: Material) {
      if (materials.delete(material)) material.dispose();
    },
    dispose() {
      materials.forEach((material) => material.dispose());
      materials.clear();
      themed.length = 0;
    },
  };
}

/** Frees the geometry, instance data and shader materials of a tree. Shared metals stay in the kit. */
export function disposeTree(root: Object3D, kit: Kit) {
  root.traverse((object) => {
    const { geometry, material } = object as Partial<Mesh>;
    geometry?.dispose();
    if (object instanceof InstancedMesh) object.dispose();
    for (const item of [material ?? []].flat()) if (item instanceof ShaderMaterial) kit.release(item);
  });
}

export const createSharedUniforms = (): SharedUniforms => ({
  uTime: { value: 0 },
  uDark: { value: 1 },
  uCyan: { value: raw(palette.dark.cyan) },
  uViolet: { value: raw(palette.dark.violet) },
  uInk: { value: raw(palette.dark.ink) },
});

