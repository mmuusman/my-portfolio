import { DirectionalLight, Group, Mesh, Object3D, PerspectiveCamera, PointLight, Scene, SphereGeometry, TorusGeometry } from "three";
import { clamp, damp, easeOut, fitDistance, lerp } from "../engine/math";
import type { SceneFactory } from "../engine/types";
import { createBust } from "./identity-bust";
import { createZones } from "./identity-zones";
import { billboard, mesh } from "./parts";
import type { IdentityEvent, IdentityView, SceneStates } from "./states";

const FACING: Record<IdentityView, number> = { front: 0, side: 1.02, back: Math.PI };
const ZOOM = { min: 0.58, max: 1.3 };
const TURN = Math.PI * 2;

/** The human behind the code: a portrait projected above its plinth, with a professional life in orbit around it. */
const createIdentity: SceneFactory<SceneStates["identity"], IdentityEvent> = (context, initial) => {
  const { kit, preset, emit, renderer } = context;
  const full = initial.variant === "full";
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 80);
  const key = new DirectionalLight(0xffffff, 1.7);
  key.position.set(-3, 5, 6);
  const rim = new PointLight(0x9a86ff, 14, 14);
  rim.position.set(3.2, 1.6, -2.6);
  scene.add(key, rim);

  const table = new Group();
  scene.add(table);
  const bust = createBust(context, initial.portrait, { assemble: full });
  table.add(bust.group);
  const zones = initial.variant === "bust" ? null : createZones(context, initial, full ? undefined : "connect");
  if (zones) table.add(zones.group);

  // Two orbits that pass low in front and high behind, so nothing crosses the face.
  const orbits = [
    { r: 2.16, tilt: 0.5, lean: 0.16, speed: 0.24, violet: false },
    { r: 2.4, tilt: 0.4, lean: -0.22, speed: -0.17, violet: true },
  ].map((spec) => {
    const holder = new Group();
    holder.position.y = -0.35;
    holder.rotation.set(spec.tilt, 0, spec.lean);
    const flow = kit.conduit({ tone: spec.violet ? 1 : 0, density: 6, flow: 0.7 });
    const ring = new Mesh(new TorusGeometry(spec.r, 0.011, 6, Math.round(140 * preset.detail)), flow);
    ring.rotation.x = Math.PI / 2;
    const riders = new Group();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TURN + (spec.violet ? 0.6 : 0);
      const bead = mesh(new SphereGeometry(i ? 0.032 : 0.055, 16, 12), spec.violet ? kit.violet : kit.cyan, [Math.cos(a) * spec.r, 0, Math.sin(a) * spec.r]);
      bead.add(billboard(i ? 0.4 : 0.7, kit.halo(spec.violet ? "violet" : "cyan", 0.9)));
      riders.add(bead);
    }
    holder.add(ring, riders);
    table.add(holder);
    return { ...spec, holder, riders, flow };
  });

  let state = initial;
  let seen = initial.command?.id ?? 0;
  let yaw = FACING[initial.view];
  let yawGoal = yaw;
  let pitch = 0;
  let pitchGoal = 0;
  let zoom = 1;
  let zoomGoal = 1;
  let distance = 12;
  let narrow = false;
  /** Half the width and height that fit in view at the portrait's depth. */
  const room = { x: 3, y: 2.6 };
  let close = 0;
  let intro = full ? 0 : 1;
  let idle = 0;
  let told = "";
  let target = 0;
  const anchors = zones?.anchors ?? new Map<string, Object3D>();

  /** Turns the short way round to a named side. */
  const face = (view: IdentityView) => {
    const to = FACING[view];
    yawGoal = to + Math.round((yawGoal - to) / TURN) * TURN;
    pitchGoal = 0;
  };
  /** Tells the page which controls still have something to do. */
  const report = () => {
    const home = FACING[state.view];
    const moved = Math.abs(Math.atan2(Math.sin(yawGoal - home), Math.cos(yawGoal - home))) > 0.03 || Math.abs(pitchGoal) > 0.03 || Math.abs(zoomGoal - 1) > 0.01;
    const pose: IdentityEvent = { moved, canZoomIn: zoomGoal > ZOOM.min + 0.01, canZoomOut: zoomGoal < ZOOM.max - 0.01 };
    const text = JSON.stringify(pose);
    if (text === told) return;
    told = text;
    emit(pose);
  };

  return {
    scene,
    camera,
    anchors,
    setState(next) {
      const before = state;
      state = next;
      if (next.view !== before.view) face(next.view);
      // Opening another zone shows it from the front.
      if (next.zone !== before.zone) face(next.view);
      const { command } = next;
      if (!command || command.id === seen) return;
      seen = command.id;
      idle = 0;
      if (command.kind === "turn") yawGoal += command.by;
      else if (command.kind === "tilt") pitchGoal = clamp(pitchGoal + command.by, -0.5, 0.6);
      else if (command.kind === "zoom") zoomGoal = clamp(zoomGoal + command.by, ZOOM.min, ZOOM.max);
      else {
        zoomGoal = 1;
        face(next.view);
      }
    },
    drag(dx, dy) {
      yawGoal += dx * 4.4;
      if (full) pitchGoal = clamp(pitchGoal + dy * 1.6, -0.5, 0.6);
      idle = 0;
    },
    zoom(delta) {
      zoomGoal = clamp(zoomGoal + delta * 0.0008, ZOOM.min, ZOOM.max);
    },
    theme(dark) {
      zones?.theme(dark);
      rim.intensity = dark ? 14 : 4;
    },
    resize(width, height) {
      narrow = width / height < 1.12;
      distance = !zones ? fitDistance(camera, 2.1, 2.5) : narrow ? fitDistance(camera, 2.05, 2.72) : fitDistance(camera, 3.15, 2.62);
      room.y = distance * Math.tan((camera.fov * Math.PI) / 360);
      room.x = (room.y * width) / height;
      bust.setPixels((height * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360)));
    },
    update({ time, dt, px, py, motion, attention }) {
      intro = motion ? Math.min(1, intro + dt / 2) : 1;
      idle = attention ? 0 : idle + dt;
      const sway = motion ? Math.sin(time * 0.34) * (state.zone ? 0.05 : 0.13) * clamp(idle / 2) : 0;
      yaw = damp(yaw, yawGoal, 3.6, dt);
      pitch = damp(pitch, pitchGoal, 3.6, dt);
      zoom = damp(zoom, zoomGoal, 5, dt);
      close = damp(close, state.focus ? 1 : 0, 3, dt);
      const turn = yaw + sway + px * 0.12;
      table.rotation.set(pitch - py * 0.045, turn, 0);

      // From the side the stack opens up, so its layers can be seen.
      const explode = Math.pow(Math.abs(Math.sin(yaw)), 1.6) + (1 - easeOut(intro)) * 1.2;
      const away = zones && state.zone ? 1 : 0;
      target = damp(target, away, 3, dt);
      bust.group.scale.setScalar(lerp(1, 0.94, target));
      bust.update({ time, dt, px, py, motion }, { yaw: turn, dissolved: state.dissolved, explode });
      zones?.update(state, { time, dt, motion, room }, narrow, state.focus);
      anchors.forEach((anchor) => {
        const place = anchor.matrixWorld.elements;
        anchor.visible = place[14] > -0.35 || Math.abs(place[12]) > 1.45;
      });

      orbits.forEach((orbit, i) => {
        // The rings hand their place to the zone's own ring.
        const show = (1 - target * (state.zone === "engineering" || state.zone === "experience" ? 1 : 0.55)) * easeOut(intro) * (1 - close * 0.8);
        orbit.flow.uniforms.uFlow.value = 0.8 * show;
        orbit.holder.visible = show > 0.03;
        orbit.holder.scale.setScalar(lerp(0.7, 1, show) * (narrow ? 0.84 : 1));
        orbit.riders.rotation.y = time * orbit.speed;
        orbit.holder.rotation.z = orbit.lean + (motion ? Math.sin(time * 0.21 + i * 2) * 0.05 : 0);
      });

      const lift = lerp(full ? -0.16 : -0.2, 0.42, close);
      camera.position.set(px * 0.22, lift + 0.32 + py * 0.16, distance * zoom * lerp(1, 0.66, close) * lerp(1.12, 1, easeOut(intro)));
      camera.lookAt(0, lift, 0);
      report();
    },
    dispose() {
      bust.dispose();
      zones?.dispose();
    },
  };
};

export default createIdentity;
