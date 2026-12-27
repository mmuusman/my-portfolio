import { systemById } from "@/data/architectures";
import { certifications, education, roles } from "@/data/experience";
import { profile } from "@/data/profile";
import { projectBySlug, projects, type Project } from "@/data/projects";
import { skillUniverse } from "@/data/skills";
import type { ChatAnswer, ChatContext } from "./contract";
import { labTopics } from "./lab-topics";
import { resolveLinks } from "./links";

type Draft = { reply: string; links?: string[]; basis?: ChatAnswer["basis"] };

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");
const has = (text: string, ...patterns: RegExp[]) => patterns.some((pattern) => pattern.test(text));
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mentions = (text: string, name: string) => new RegExp(`(^|[^a-z0-9])${escape(name.toLowerCase())}($|[^a-z0-9])`).test(text);

const NAMES: Record<string, string[]> = {
  rovado: ["rovado", "marketplace", "e-commerce", "ecommerce", "store"],
  "my-portfolio": ["this site", "this website", "this portfolio", "developer portfolio", "my-portfolio"],
  "frontend-portfolio": ["frontend portfolio", "frontend-portfolio", "html portfolio"],
  "ai-labs-python": ["ai labs", "ai-labs", "ai lab", "notebook", "8-puzzle", "vacuum"],
};
const findProject = (text: string) => projects.find((project) => NAMES[project.slug]?.some((name) => mentions(text, name)));

/** Technology names as visitors type them: "react" finds "React.js". */
function findSkill(text: string) {
  const all = skillUniverse.flatMap((group) => group.skills);
  return all.find((skill) => {
    const plain = skill.name.toLowerCase().replace(/\.js$|\d$/g, "");
    return mentions(text, skill.name) || mentions(text, plain) || (skill.name.includes("(RAG)") && mentions(text, "rag"));
  });
}

function aboutProject(project: Project, text: string): Draft {
  const { caseStudy } = project;
  const links = [`project-${project.slug}`, `repo-${project.slug}`, `live-${project.slug}`];
  const items = (entries: { title: string; text: string }[]) => list(entries.map((item) => `**${item.title}.** ${item.text}`));
  const system = caseStudy.system ? systemById(caseStudy.system) : undefined;
  if (has(text, /architect|structure|how (does|is) (it|this)|request|flow|work\b/) && system) {
    return { reply: `${system.summary}\n\n${list(system.nodes.map((node) => `**${node.label}** (${node.tech}). ${node.role}`))}`, links };
  }
  if (has(text, /decision|why|trade.?off|choice|chose|reason/)) return { reply: `Decisions visible in the code of ${project.short}:\n\n${items(caseStudy.decisions)}`, links };
  if (has(text, /limit|missing|simulat|real|honest|weak|unfinished/)) return { reply: list(caseStudy.limits), links };
  if (has(text, /\bai\b|gemini|llm|assistant|model/) && project.tags.includes("Google Gemini API")) {
    const item = caseStudy.features.find((feature) => /assistant/i.test(feature.title));
    return { reply: `${item?.text ?? project.description}\n\n${items(caseStudy.decisions.filter((entry) => /gemini|ai |model/i.test(entry.title + entry.text)))}`, links };
  }
  if (has(text, /tech|stack|built with|tools?|framework|language/)) return { reply: `${project.title} uses ${project.tags.join(", ")}.\n\n${project.description}`, links };
  return { reply: `${caseStudy.overview}\n\n${items(caseStudy.features)}`, links };
}

function draft(question: string, context: ChatContext | undefined): Draft {
  const text = question.toLowerCase();
  const named = findProject(text);
  if (named) return aboutProject(named, text);

  if (context?.kind === "lab" && !has(text, /usman|contact|hire|resume|résumé|project|experience|education/)) {
    const topic = labTopics[context.topic];
    return { reply: topic.facts, basis: "general", links: [] };
  }
  if (context?.kind === "project" && !has(text, /usman|contact|hire|email|education|experience|other project/)) {
    const project = projectBySlug(context.slug);
    if (project) return aboutProject(project, text);
  }

  if (has(text, /contact|hire|email|reach|linkedin|get in touch|available|availability/)) {
    return { reply: `You can email Usman at ${profile.email}, use the contact form, or find him on LinkedIn. I do not have information about his availability or rates, so please ask him directly.`, links: ["contact", "email", "linkedin"] };
  }
  if (has(text, /\bfirst\b|start with|where .*start|recommend|\bbest\b|should i/)) {
    const pick = projects.find((project) => project.featured)!;
    return { reply: `Start with **${pick.title}**. ${pick.description} It shows the widest range of his work.`, links: [`project-${pick.slug}`, `live-${pick.slug}`, "projects"] };
  }
  if (has(text, /full.?stack/)) {
    const found = projects.filter((project) => project.kind === "Full-stack");
    return { reply: `Two projects cover the full stack:\n\n${list(found.map((project) => `**${project.title}.** ${project.description}`))}`, links: found.map((project) => `project-${project.slug}`) };
  }
  if (has(text, /educat|degree|stud(y|ie)|universit|diploma|school/)) {
    return { reply: list(education.map((item) => `**${item.credential}**, ${item.school}, ${item.period}${item.status ? ` (${item.status.toLowerCase()})` : ""}`)), links: ["experience"] };
  }
  if (has(text, /certif/)) return { reply: list(certifications.map((item) => `**${item.name}**, ${item.issuer}, ${item.date}`)), links: ["experience"] };
  if (has(text, /experience|intern|job|work(ed)? (at|for|history)|career|role|company|resume|résumé|\bcv\b/)) {
    return { reply: list(roles.map((role) => `**${role.title}**, ${role.company}, ${role.period}. ${role.points[0]}`)), links: ["experience"] };
  }
  const skill = findSkill(text);
  if (skill) {
    const used = projects.filter((project) => skill.projects?.includes(project.slug));
    return {
      reply: `**${skill.name}.** ${skill.note}\n\n${used.length ? `You can see it in:\n\n${list(used.map((project) => `**${project.title}.** ${project.description}`))}` : "It is on his skills list, but none of his public repositories shows it yet."}`,
      links: used.length ? used.map((project) => `project-${project.slug}`) : ["skills"],
    };
  }
  if (has(text, /\bai\b|artificial|gemini|\bllm|machine learning|chatbot/)) {
    return {
      reply: `Usman has integrated the Google Gemini API into two projects:\n\n${list(["**Rovado.** A support assistant that answers from the store's current products, with a rule-based fallback.", "**This site.** The assistant you are using, grounded in the site's own data and limited to approved links."])}\n\nHis coursework also covers classic AI: search and simple agents.`,
      links: ["project-rovado", "project-my-portfolio", "project-ai-labs-python"],
    };
  }
  if (has(text, /special|skill|stack|tech|good at|what (does|can) (he|usman)|know/)) {
    return { reply: `${profile.intro.replace(/^I build/, "Usman builds").replace("develop backend", "develops backend").replace("and integrate", "and integrates")}\n\n${list(skillUniverse.map((group) => `**${group.title}:** ${group.skills.map((item) => item.name).join(", ")}`))}`, links: ["skills", "projects"] };
  }
  if (has(text, /project|portfolio|built|github|repo|code/)) {
    return { reply: `Four public projects:\n\n${list(projects.map((project) => `**${project.title}.** ${project.description}`))}`, links: ["projects", "github"] };
  }
  if (has(text, /who (are|is)|about|usman|yourself/)) {
    return { reply: `${profile.name} is a ${profile.title.replace(" |", " and").toLowerCase().replace("ai", "AI")} based in ${profile.location}. I am the assistant on this site, not Usman himself.`, links: ["about", "projects", "contact"] };
  }
  if (has(text, /^(hi|hello|hey|salam|assalam)/)) return { reply: "Hello. Ask me about Usman's projects, skills, experience or how something here was built.", links: ["projects", "lab"] };
  return { reply: `I could not match that to anything on this site. I can answer questions about Usman's projects, skills, experience, education and how to contact him.`, links: ["projects", "experience", "contact"] };
}

/** Answers from the site's own records with keyword rules. Used when Gemini is not configured or does not reply. */
export function answerLocally(question: string, context?: ChatContext): ChatAnswer {
  const { reply, links = [], basis = "verified" } = draft(question, context);
  return { reply, links: resolveLinks(links), basis, source: "index" };
}
