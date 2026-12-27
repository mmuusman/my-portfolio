import type { IdentityZone, SceneStates } from "@/components/world/scenes/states";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillUniverse } from "@/data/skills";
import { milestones } from "@/data/timeline";
import { createNetwork, forward } from "@/lib/algorithms/mlp";

/** The photograph with its background removed. The person in it is unchanged. See docs/ARCHITECTURE.md. */
export const PORTRAIT = "/identity/portrait.webp";

export const zones: { id: IdentityZone; name: string; about: string; /** Label position, in percent, when the scene is not drawing. */ x: number; y: number }[] = [
  { id: "engineering", name: "Software Engineering", about: "Skills, what each one does, and the projects that use it", x: 17, y: 24 },
  { id: "ai", name: "AI Integration", about: "What I build with language models, and a network to train", x: 84, y: 24 },
  { id: "projects", name: "Projects", about: "Four repositories, each with a studio you can try", x: 14, y: 66 },
  { id: "experience", name: "Experience", about: "Internships, freelance work, study and certifications", x: 85, y: 66 },
  { id: "connect", name: "Connect", about: "Email, profiles and the contact form", x: 50, y: 95 },
];

export const engineeringGroups = skillUniverse.filter((group) => group.id !== "ai");
export const aiSkills = skillUniverse.find((group) => group.id === "ai")!.skills;

/** Ways to get in touch, in the order the scene places them. */
export const contactPoints = [
  { id: "email", name: "Email", href: `mailto:${profile.email}`, external: false },
  { id: "linkedin", name: "LinkedIn", href: profile.linkedin, external: true },
  { id: "github", name: "GitHub", href: profile.github, external: true },
  { id: "form", name: "Contact form", href: "/contact", external: false },
];

export const NETWORK_SIZES = [2, 4, 4, 1];
const seedNetwork = createNetwork(NETWORK_SIZES);

/** What every place that shows the sculpture starts from. */
export const identityBase: SceneStates["identity"] = {
  portrait: PORTRAIT,
  variant: "bust",
  view: "front",
  zone: null,
  group: null,
  picked: null,
  focus: false,
  dissolved: false,
  command: null,
  tech: engineeringGroups.map((group) => ({ id: group.id, skills: group.skills.map((skill) => skill.name) })),
  models: aiSkills.map((skill) => skill.name),
  projects: projects.map((project) => project.slug),
  milestones: milestones.map(({ id, kind }) => ({ id, kind })),
  links: contactPoints.map((point) => point.id),
  network: { sizes: NETWORK_SIZES, weights: seedNetwork.weights, activations: forward(seedNetwork, [0.6, -0.4]) },
};

/** Long skill names, cut to fit a label in the scene. */
export const shortSkill = (name: string) =>
  name.replace("Retrieval-Augmented Generation (RAG)", "RAG").replace("AI Application Development", "AI apps").replace("LLM API Integration", "LLM APIs").replace("Visual Studio Code", "VS Code");
