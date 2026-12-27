import { Group, LineCurve3, Mesh, Object3D, PlaneGeometry, RingGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type ShaderMaterial } from "three";
import type { SceneContext } from "../engine/types";
import { damp, lerp } from "../engine/math";
import { artifactFor } from "./artifacts";
import { marker } from "./markers";
import { createNeurons } from "./neurons";
import { billboard, device, mesh, spin, type Device } from "./parts";
import type { IdentityZone, SceneStates } from "./states";

type State = SceneStates["identity"];
type Tick = { time: number; dt: number; motion: boolean; room: { x: number; y: number } };
/** Keeps an object of the given radius inside the view, on the side it belongs to. */
const inside = (x: number, half: number, radius: number) => Math.sign(x) * Math.min(Math.abs(x), half - radius);
/** One part of the profile, drawn around the sculpture while its zone is open. */
type Zone = { group: Group; update: (state: State, tick: Tick, presence: number, narrow: boolean) => void; theme?: (dark: boolean) => void; dispose?: () => void };

const X = new Vector3(1, 0, 0);
const TAU = Math.PI * 2;
const direction = new Vector3();

export function createZones({ kit, preset }: Pick<SceneContext, "kit" | "preset">, initial: State, only?: IdentityZone) {
  const group = new Group();
  const anchors = new Map<string, Object3D>();
  const round = Math.round(96 * preset.detail);

  const label = (id: string, parent: Object3D, y: number, z = 0) => {
    const point = new Object3D();
    point.position.set(0, y, z);
    parent.add(point);
    anchors.set(id, point);
  };
  /** A signal line whose ends can move. Its pulses run from a to b. */
  const strand = (tone: number, density = 1.4) => {
    const flow = kit.conduit({ tone, density, flow: 0 });
    const line = new Mesh(new TubeGeometry(new LineCurve3(new Vector3(), new Vector3(1, 0, 0)), 1, 0.011, 6), flow);
    return {
      line,
      flow,
      connect(a: Vector3, b: Vector3) {
        line.position.copy(a);
        line.scale.x = Math.max(0.001, direction.copy(b).sub(a).length());
        line.quaternion.setFromUnitVectors(X, direction.normalize());
      },
    };
  };
  const node = (radius: number, violet: boolean) => {
    const holder = new Group();
    const halo = kit.halo(violet ? "violet" : "cyan", 0.5);
    holder.add(mesh(new SphereGeometry(radius, 18, 12), violet ? kit.violet : kit.cyan), billboard(radius * 11, halo));
    return { holder, halo };
  };
  const ringOf = (radius: number, tone: number) => {
    const flow = kit.conduit({ tone, density: 9, flow: 0 });
    const ring = new Mesh(new TorusGeometry(radius, 0.012, 6, round), flow);
    ring.rotation.x = Math.PI / 2;
    return { ring, flow };
  };

  /* ---------- Overview: one beacon for each zone ---------- */
  function overview(): Zone {
    const zone = new Group();
    const devices: Device[] = [];
    const build = (id: IdentityZone) => {
      const body = new Group();
      if (id === "engineering" || id === "ai") {
        const part = device(id === "ai" ? "ai" : "server", kit);
        part.group.scale.setScalar(0.62);
        devices.push(part);
        body.add(part.group);
      } else if (id === "projects") {
        body.add(mesh(new TorusGeometry(0.33, 0.035, 12, 48), kit.metal), mesh(new TorusGeometry(0.27, 0.01, 6, 48), kit.violet), new Mesh(new PlaneGeometry(0.34, 0.24), kit.film("mix", 1.6)));
      } else if (id === "experience") {
        const stone = marker("education", kit);
        stone.scale.setScalar(0.95);
        body.add(stone);
      } else {
        body.add(mesh(new SphereGeometry(0.09, 20, 14), kit.cyan));
        for (const r of [0.2, 0.33]) body.add(mesh(new TorusGeometry(r, 0.014, 8, 40), kit.metal));
      }
      return body;
    };
    const places: Record<IdentityZone, [number, number, number]> = {
      engineering: [-2.62, 1.12, 0.1],
      ai: [2.62, 1.12, 0.1],
      projects: [-2.78, -0.62, 0.55],
      experience: [2.78, -0.62, 0.55],
      connect: [0, -1.62, 2.05],
    };
    const beacons = (Object.keys(places) as IdentityZone[]).map((id, i) => {
      const [x, y, z] = places[id];
      const holder = new Group();
      const body = build(id);
      const halo = kit.halo(i % 2 ? "violet" : "cyan", 0.5);
      holder.add(body, billboard(1.7, halo));
      label(`z:${id}`, holder, id === "connect" ? -0.46 : -0.58, 0.1);
      const link = strand(i % 2, 1.8);
      zone.add(holder, link.line);
      // Lines leave the edge of the frame, or the front of the projector.
      const from = id === "connect" ? new Vector3(0, -1.98, 1.15) : new Vector3(Math.sign(x) * 1.42, y * 0.82, 0);
      return { id, holder, body, link, from, home: new Vector3(x, y, z), i };
    });
    const place = new Vector3();
    return {
      group: zone,
      update(_state, { time, dt, motion, room }, presence, narrow) {
        beacons.forEach(({ id, holder, body, link, from, home, i }) => {
          place.copy(home);
          if (narrow && id !== "connect") place.set(home.x, home.y > 0 ? 1.95 : -1.3, home.z + 0.3);
          place.x = inside(place.x, room.x, 0.72);
          place.y += motion ? Math.sin(time * 0.7 + i * 1.9) * 0.05 : 0;
          holder.position.copy(place).multiplyScalar(lerp(1.35, 1, presence));
          holder.scale.setScalar(Math.max(0.001, presence) * (narrow ? 0.86 : 1));
          body.rotation.set(0.18, (id === "engineering" ? 0.35 : id === "projects" ? 0.4 : time * 0.35) + Math.sin(time * 0.4 + i) * 0.14, 0);
          link.connect(from, holder.position);
          link.flow.uniforms.uFlow.value = presence * 0.9;
          link.line.visible = presence > 0.35 && !(narrow && id !== "connect");
        });
        spin(devices, dt);
      },
    };
  }

  /* ---------- Software engineering: skills on a ring that turns to the chosen group ---------- */
  function engineering(): Zone {
    const zone = new Group();
    const tilt = new Group();
    tilt.position.y = -0.36;
    tilt.rotation.x = 0.29;
    zone.add(tilt);
    const R = 2.72;
    const orbit = ringOf(R, 0);
    const outer = ringOf(R + 0.2, 1);
    tilt.add(orbit.ring, outer.ring);
    const count = initial.tech.length;
    let turn = 0;
    const hubs = initial.tech.map((item, i) => {
      const hub = new Group();
      const cube = mesh(new SphereGeometry(0.13, 24, 16), kit.metal);
      const collar = mesh(new TorusGeometry(0.2, 0.016, 8, 40), i % 2 ? kit.violet : kit.cyan);
      const halo = kit.halo(i % 2 ? "violet" : "cyan", 0.5);
      hub.add(cube, collar, billboard(1.3, halo));
      label(`g:${item.id}`, hub, -0.34, 0.05);
      tilt.add(hub);
      const skills = item.skills.map((name, k) => {
        const star = node(0.052, i % 2 === 1);
        label(`s:${name}`, star.holder, -0.2, 0.05);
        const link = strand(i % 2, 1);
        tilt.add(star.holder, link.line);
        return { name, ...star, link, k };
      });
      return { id: item.id, hub, collar, halo, skills, angle: (i / count) * TAU, open: 0 };
    });
    const at = (angle: number, radius: number, y: number, target: Vector3) => target.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
    return {
      group: zone,
      update(state, { time, dt, motion, room }, presence, narrow) {
        const chosen = hubs.find((hub) => hub.id === state.group);
        const goal = chosen ? -chosen.angle : 0;
        turn = damp(turn, turn + Math.atan2(Math.sin(goal - turn), Math.cos(goal - turn)), 3, dt);
        const squeeze = Math.min(1, (room.x - 0.32) / R);
        tilt.scale.set(squeeze, 1, narrow ? 0.8 : 1);
        zone.scale.setScalar(lerp(0.75, 1, presence));
        orbit.flow.uniforms.uFlow.value = presence;
        outer.flow.uniforms.uFlow.value = presence * 0.35;
        hubs.forEach((hub) => {
          const active = hub.id === state.group;
          hub.open = damp(hub.open, active ? 1 : 0, 4, dt);
          at(hub.angle + turn, R, 0, hub.hub.position);
          // The open group steps back so its technologies can stand in front of it.
          hub.hub.position.y += hub.open * 0.62;
          hub.hub.scale.setScalar((1 + hub.open * 0.25) * presence || 0.001).divide(new Vector3(squeeze, 1, narrow ? 0.8 : 1));
          hub.collar.rotation.set(time * 0.6, time * 0.4, 0);
          hub.halo.uniforms.uStrength.value = 0.45 + hub.open * 0.6;
          const n = hub.skills.length;
          hub.skills.forEach((skill) => {
            const picked = state.picked === skill.name;
            const slot = n === 1 ? 0 : skill.k / (n - 1) - 0.5;
            const reach = Math.min(narrow ? 1.75 : 1.9, 0.42 * (n - 1) * (narrow ? 1.3 : 1));
            // Three heights, so neighbouring labels never sit on one line.
            const row = [0, -0.34, 0.36][skill.k % 3] * (narrow ? 1.25 : n > 3 ? 1 : 0.6);
            at(hub.angle + turn + slot * lerp(0.3, reach, hub.open), R + hub.open * 0.12, row * hub.open - hub.open * 0.12, skill.holder.position);
            const size = lerp(0.6, picked ? 1.9 : 1.15, hub.open) * presence;
            skill.holder.scale.setScalar(size || 0.001).divide(new Vector3(squeeze, 1, narrow ? 0.8 : 1));
            skill.halo.uniforms.uStrength.value = (picked ? 1.1 : 0.4) * lerp(0.35, 1, hub.open) + (motion ? Math.sin(time * 1.4 + skill.k) * 0.06 : 0);
            skill.link.connect(hub.hub.position, skill.holder.position);
            skill.link.flow.uniforms.uFlow.value = hub.open * presence * (picked ? 1.6 : 0.6);
            skill.link.line.visible = hub.open > 0.08;
          });
        });
      },
    };
  }

  /* ---------- AI: a real network whose middle links pass behind the head ---------- */
  function ai(): Zone {
    const zone = new Group();
    const body = new Group();
    zone.add(body);
    const columns = [-2.95, -2.02, 2.02, 2.95];
    const { sizes } = initial.network;
    const neurons = createNeurons(
      kit,
      sizes,
      (layer, index) => {
        const rows = sizes[layer];
        return new Vector3(columns[layer], 0.28 + ((rows - 1) / 2 - index) * 0.56, layer === 0 || layer === sizes.length - 1 ? 0.15 : -0.42);
      },
      0.56,
    );
    body.add(neurons.group);
    const crystals = initial.models.map((name, i) => {
      const part = device("ai", kit);
      part.group.scale.setScalar(0.44);
      const holder = new Group();
      const halo = kit.halo("violet", 0.4);
      holder.add(part.group, billboard(1.3, halo));
      label(`m:${name}`, holder, -0.36, 0.05);
      zone.add(holder);
      return { name, holder, part, halo, x: i % 2 ? 1 : -1, y: i < 2 ? 1 : -1 };
    });
    return {
      group: zone,
      theme: neurons.theme,
      dispose: neurons.dispose,
      update(state, { time, dt, motion, room }, presence) {
        body.scale.set(Math.min(1, (room.x - 0.2) / 2.95) * lerp(1.5, 1, presence), lerp(0.7, 1, presence), 1);
        neurons.update(state.network, time, dt, motion);
        crystals.forEach((crystal, i) => {
          const picked = state.picked === crystal.name;
          crystal.holder.position.set(inside(crystal.x * 2.45, room.x, 0.5), (crystal.y > 0 ? 1.92 : -1.42) + (motion ? Math.sin(time * 0.6 + i * 1.6) * 0.04 : 0), 0.35);
          crystal.holder.scale.setScalar(presence * (picked ? 1.35 : 1) || 0.001);
          crystal.halo.uniforms.uStrength.value = picked ? 1.1 : 0.4;
        });
        spin(crystals.map((crystal) => crystal.part), dt);
      },
    };
  }

  /* ---------- Projects: each one's own artifact ---------- */
  function projects(): Zone {
    const zone = new Group();
    const items = initial.projects.map((slug, i) => {
      const artifact = artifactFor(slug, kit);
      const holder = new Group();
      const halo = kit.halo(i % 2 ? "violet" : "cyan", 0.4);
      const dial = new Mesh(new RingGeometry(0.9, 1, round), kit.dial(60, { inner: 0.9, strength: 0.5, tone: i % 2 }));
      dial.position.z = -0.45;
      holder.add(artifact.group, billboard(2.6, halo), dial);
      label(`p:${slug}`, holder, -0.86, 0.2);
      const link = strand(i % 2, 1.8);
      zone.add(holder, link.line);
      return { slug, artifact, holder, halo, dial, link, x: i % 2 ? 1 : -1, y: i < 2 ? 1 : -1, size: 0.8 };
    });
    const from = new Vector3();
    return {
      group: zone,
      update(state, { time, dt, motion, room }, presence, narrow) {
        items.forEach((item, i) => {
          const picked = state.picked === item.slug;
          item.size = damp(item.size, picked ? 1.06 : state.picked ? 0.66 : 0.8, 5, dt);
          item.holder.position.set(inside(item.x * 2.6, room.x, narrow ? 0.66 : 0.82) * lerp(1.5, 1, presence), item.y > 0 ? (narrow ? 1.75 : 1.16) : narrow ? -1.32 : -0.98, 0.4 + (picked ? 0.45 : 0));
          item.holder.position.y += motion ? Math.sin(time * 0.6 + i * 1.7) * 0.04 : 0;
          item.holder.scale.setScalar(item.size * presence * (narrow ? 0.8 : 1) || 0.001);
          item.halo.uniforms.uStrength.value = picked ? 1 : 0.35;
          item.dial.rotation.z = time * 0.08 * (i % 2 ? -1 : 1);
          item.artifact.update(time + i * 3, dt);
          link(item, from.set(item.x * 1.42, item.holder.position.y * 0.8, 0), presence * (picked ? 1.5 : 0.6), narrow);
        });
        function link(item: (typeof items)[number], start: Vector3, flow: number, hide: boolean) {
          item.link.connect(start, item.holder.position);
          item.link.flow.uniforms.uFlow.value = flow;
          item.link.line.visible = presence > 0.35 && !hide;
        }
      },
    };
  }

  /* ---------- Experience: dated milestones on a turning ring ---------- */
  function experience(): Zone {
    const zone = new Group();
    const tilt = new Group();
    tilt.position.y = -0.42;
    tilt.rotation.x = 0.3;
    zone.add(tilt);
    const R = 2.62;
    const rail = ringOf(R, 0.4);
    tilt.add(rail.ring);
    const step = TAU / (initial.milestones.length + 1.6);
    let turn = 0;
    const stations = initial.milestones.map((item, i) => {
      const holder = new Group();
      const body = marker(item.kind, kit);
      const halo = kit.halo(item.kind === "education" ? "violet" : "cyan", 0.4);
      const dial = new Mesh(new RingGeometry(0.86, 1, 48), kit.dial(36, { inner: 0.86, strength: 0.6, tone: item.kind === "education" ? 1 : 0 }));
      dial.scale.setScalar(0.5);
      holder.add(body, billboard(1.7, halo), dial);
      label(`t:${item.id}`, holder, -0.56, 0.1);
      tilt.add(holder);
      return { id: item.id, holder, body, halo, dial, near: 0, i };
    });
    return {
      group: zone,
      update(state, { time, dt, room }, presence, narrow) {
        const chosen = stations.find((station) => station.id === state.picked) ?? stations[0];
        turn = damp(turn, -chosen.i * step, 3, dt);
        const squeeze = Math.min(1, (room.x - 0.36) / R);
        tilt.scale.set(squeeze, 1, narrow ? 0.8 : 1);
        rail.flow.uniforms.uFlow.value = presence;
        stations.forEach((station) => {
          station.near = damp(station.near, station === chosen ? 1 : 0, 5, dt);
          const angle = station.i * step + turn;
          station.holder.position.set(Math.sin(angle) * R, station.near * 0.12, Math.cos(angle) * R);
          station.holder.scale.setScalar(presence * (0.62 + station.near * 0.5) || 0.001).divide(new Vector3(squeeze, 1, narrow ? 0.8 : 1));
          station.holder.rotation.x = -tilt.rotation.x;
          station.body.rotation.set(0.3, time * 0.35 + station.i, 0);
          station.dial.rotation.z = time * 0.1 + station.i;
          station.halo.uniforms.uStrength.value = 0.25 + station.near * 0.8;
        });
      },
    };
  }

  /* ---------- Connect: signals leaving the portrait ---------- */
  function connect(): Zone {
    const zone = new Group();
    const waves = kit.shader(
      /* glsl */ `
      varying vec2 vUv; uniform float uPower;
      void main() {
        float r = length((vUv - 0.5) * 2.0);
        float wave = fract(r * 4.0 - uTime * 0.28);
        float line = smoothstep(0.9, 0.985, wave) * smoothstep(1.0, 0.985, wave);
        gl_FragColor = paint(mix(uCyan, uViolet, r), line * smoothstep(1.0, 0.45, r) * smoothstep(0.12, 0.35, r) * uPower * 0.7);
      }`,
      { uPower: { value: 0 } },
    );
    const plane = new Mesh(new PlaneGeometry(8.4, 8.4), waves);
    plane.position.z = -1.25;
    zone.add(plane);
    const items = initial.links.map((id, i) => {
      const holder = new Group();
      const core = node(0.1, i % 2 === 1);
      const rings = [0.24, 0.36].map((r) => mesh(new TorusGeometry(r, 0.014, 8, 48), kit.metal));
      holder.add(core.holder, ...rings);
      label(`c:${id}`, holder, -0.56, 0.1);
      const link = strand(i % 2, 2.2);
      zone.add(holder, link.line);
      return { id, holder, rings, link, halo: core.halo, x: i % 2 ? 1 : -1, y: i < 2 ? 1 : -1 };
    });
    const from = new Vector3();
    return {
      group: zone,
      update(_state, { time, motion, room }, presence, narrow) {
        (waves as ShaderMaterial).uniforms.uPower.value = presence;
        items.forEach((item, i) => {
          item.holder.position.set(inside(item.x * 2.5, room.x, 0.5) * lerp(1.4, 1, presence), item.y > 0 ? (narrow ? 1.75 : 1.05) : narrow ? -1.3 : -0.72, 0.5);
          item.holder.position.y += motion ? Math.sin(time * 0.8 + i * 1.4) * 0.05 : 0;
          item.holder.scale.setScalar(presence || 0.001);
          item.rings[0].rotation.set(time * 0.5 + i, time * 0.3, 0);
          item.rings[1].rotation.set(time * -0.3, time * 0.42 + i, 0);
          item.link.connect(from.set(item.x * 1.42, item.holder.position.y * 0.8, 0), item.holder.position);
          item.link.flow.uniforms.uFlow.value = presence * 1.1;
          item.link.line.visible = presence > 0.35 && !narrow;
        });
      },
    };
  }

  const builders: [IdentityZone | null, () => Zone][] = [
    [null, overview],
    ["engineering", engineering],
    ["ai", ai],
    ["projects", projects],
    ["experience", experience],
    ["connect", connect],
  ];
  const zones = builders.filter(([id]) => !only || id === only).map(([id, build]) => ({ id, zone: build(), presence: 0 }));
  zones.forEach(({ zone }) => group.add(zone.group));

  return {
    group,
    anchors,
    theme: (dark: boolean) => zones.forEach(({ zone }) => zone.theme?.(dark)),
    update(state: State, tick: Tick, narrow: boolean, hidden: boolean) {
      zones.forEach((entry) => {
        const wanted = !hidden && entry.id === state.zone ? 1 : 0;
        entry.presence = damp(entry.presence, wanted, wanted ? 3.4 : 7, tick.dt);
        if (Math.abs(entry.presence - wanted) < 0.004) entry.presence = wanted;
        entry.zone.group.visible = entry.presence > 0;
        if (entry.presence > 0) entry.zone.update(state, tick, entry.presence, narrow);
      });
    },
    dispose: () => zones.forEach(({ zone }) => zone.dispose?.()),
  };
}
