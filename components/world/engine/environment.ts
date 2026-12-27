import { BackSide, Color, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, type WebGLRenderer } from "three";

/**
 * A small light studio baked into an environment map. Metals reflect these
 * strips, which is where most of the colour in the scenes comes from.
 */
export function createEnvironment(renderer: WebGLRenderer, dark: boolean) {
  const studio = new Scene();
  const sky = new ShaderMaterial({
    side: BackSide,
    uniforms: {
      top: { value: new Color(dark ? 0x1b2740 : 0xffffff) },
      bottom: { value: new Color(dark ? 0x05070d : 0x9aa7bd) },
    },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec3 vP; uniform vec3 top; uniform vec3 bottom; void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(-0.6, 0.8, vP.y)), 1.0); }",
  });
  studio.add(new Mesh(new SphereGeometry(20, 24, 16), sky));

  const strips: [number, number, [number, number, number], [number, number]][] = [
    // colour, intensity, position, size
    [0xffffff, dark ? 9 : 6, [0, 9, 3], [9, 2.2]],
    [0x3fdcff, dark ? 11 : 3, [-9, 1, 3], [1.6, 9]],
    [0x8a72ff, dark ? 12 : 3.5, [9, 0, 1], [1.6, 9]],
    [0xffffff, dark ? 3 : 5, [2, 1, 11], [2.2, 5]],
    [0x3fdcff, dark ? 4 : 1.5, [3, -9, 0], [8, 1.4]],
  ];
  for (const [color, intensity, position, size] of strips) {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity) });
    const strip = new Mesh(new PlaneGeometry(...size), material);
    strip.position.set(...position);
    strip.lookAt(0, 0, 0);
    studio.add(strip);
  }

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(studio, 0.035);
  generator.dispose();
  studio.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      (object.material as ShaderMaterial).dispose();
    }
  });
  return target;
}
