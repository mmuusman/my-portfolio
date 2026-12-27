import { CylinderGeometry, Group, OctahedronGeometry } from "three";
import type { MilestoneKind } from "@/data/timeline";
import type { Kit } from "../engine/materials";
import { mesh, rounded } from "./parts";

/** Work is a machined block, education a cut stone, a certification a struck medal. */
export function marker(kind: MilestoneKind, kit: Kit) {
  const group = new Group();
  if (kind === "work") {
    group.add(mesh(rounded(0.46, 0.46, 0.46, 0.07, kit), kit.metal), mesh(rounded(0.47, 0.06, 0.47, 0.02, kit), kit.cyan));
  } else if (kind === "education") {
    group.add(mesh(new OctahedronGeometry(0.36, 0), kit.metal), mesh(new OctahedronGeometry(0.16, 0), kit.violet, [0, 0, 0.26]));
  } else {
    const medal = mesh(new CylinderGeometry(0.32, 0.32, 0.09, 40), kit.metal);
    medal.rotation.x = Math.PI / 2;
    const face = mesh(new CylinderGeometry(0.2, 0.2, 0.1, 6), kit.cyan);
    face.rotation.x = Math.PI / 2;
    group.add(medal, face);
  }
  return group;
}
