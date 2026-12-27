import { Color, CylinderGeometry, Group, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from "three";
import { palette, type Kit } from "../engine/materials";
import { clamp, damp } from "../engine/math";

const UP = new Vector3(0, 1, 0);

export type NetworkValues = { weights: number[][][]; activations: number[][] };

/**
 * A feed-forward network drawn from live values. Link thickness is the size of a
 * weight, its colour is the sign, and a neuron's glow is its activation.
 */
export function createNeurons(kit: Kit, sizes: number[], at: (layer: number, index: number) => Vector3, scale = 1) {
  const group = new Group();
  const neurons = sizes.flatMap((count, layer) => Array.from({ length: count }, (_, index) => ({ layer, index, position: at(layer, index), value: 0 })));
  const links = sizes.slice(1).flatMap((count, layer) =>
    Array.from({ length: count }, (_, to) => Array.from({ length: sizes[layer] }, (_, from) => ({ layer, from, to, a: at(layer, from), b: at(layer + 1, to), weight: 0 }))).flat(),
  );

  const neuronMaterial = kit.own(new MeshStandardMaterial({ metalness: 0.35, roughness: 0.28 }));
  const linkMaterial = kit.own(new MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }));
  const pulseMaterial = kit.own(new MeshBasicMaterial({ toneMapped: false }));
  const round = Math.round(28 * kit.preset.detail);
  const balls = new InstancedMesh(new SphereGeometry(0.24 * scale, round, round), neuronMaterial, neurons.length);
  const rods = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6, 1), linkMaterial, links.length);
  const pulses = new InstancedMesh(new SphereGeometry(0.035 * scale, 8, 6), pulseMaterial, links.length);
  group.add(rods, balls, pulses);

  const colors = { positive: new Color(), negative: new Color(), rest: new Color(), mix: new Color() };
  const matrix = new Matrix4();
  const turn = new Quaternion();
  const size = new Vector3();
  const along = new Vector3();
  const place = (factor: number, position: Vector3) => matrix.makeScale(factor, factor, factor).setPosition(position);

  return {
    group,
    theme(dark: boolean) {
      const tones = dark ? palette.dark : palette.light;
      colors.positive.setHex(tones.cyan);
      colors.negative.setHex(tones.violet);
      colors.rest.setHex(dark ? 0x2a3448 : 0xc4cddb);
    },
    update({ weights, activations }: NetworkValues, time: number, dt: number, motion: boolean) {
      neurons.forEach((neuron, i) => {
        neuron.value = damp(neuron.value, activations[neuron.layer]?.[neuron.index] ?? 0, 6, dt);
        const strength = clamp(Math.abs(neuron.value));
        balls.setMatrixAt(i, place(0.8 + strength * 0.42, neuron.position));
        balls.setColorAt(i, colors.mix.copy(colors.rest).lerp(neuron.value >= 0 ? colors.positive : colors.negative, 0.12 + strength * 0.88));
      });
      links.forEach((link, i) => {
        link.weight = damp(link.weight, weights[link.layer]?.[link.to]?.[link.from] ?? 0, 6, dt);
        const strength = clamp(Math.abs(link.weight) / 3);
        along.copy(link.b).sub(link.a);
        const length = along.length();
        turn.setFromUnitVectors(UP, along.normalize());
        const radius = (0.004 + strength * 0.032) * scale;
        rods.setMatrixAt(i, matrix.compose(size.copy(link.a).add(link.b).multiplyScalar(0.5), turn, new Vector3(radius, length, radius)));
        const tone = link.weight >= 0 ? colors.positive : colors.negative;
        rods.setColorAt(i, colors.mix.copy(colors.rest).lerp(tone, 0.25 + strength * 0.75));
        const source = clamp(Math.abs(activations[link.layer]?.[link.from] ?? 0));
        const t = (time * 0.45 + link.from * 0.13 + link.to * 0.07) % 1;
        pulses.setMatrixAt(i, place(motion ? source * (0.5 + strength) * 1.5 : 0, size.copy(link.a).lerp(link.b, t)));
        pulses.setColorAt(i, tone);
      });
      for (const item of [balls, rods, pulses]) {
        item.instanceMatrix.needsUpdate = true;
        if (item.instanceColor) item.instanceColor.needsUpdate = true;
      }
    },
    dispose() {
      for (const material of [neuronMaterial, linkMaterial, pulseMaterial]) kit.release(material);
    },
  };
}
