"use client";

import { ArrowUp, Bot, Box, BriefcaseBusiness, Code2, Compass, Copy, ExternalLink, Gauge, Mail, MonitorPlay, Moon, PersonStanding, Search, Share2, Sun, Volume2, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { immersiveScenes } from "@/components/site/immersive-view";
import { Dialog } from "@/components/ui/dialog";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillUniverse } from "@/data/skills";
import { studios } from "@/data/studios";
import { scrollToTop, settings, updateSettings, type QualitySetting } from "@/lib/settings";
import { theme, toggleTheme } from "@/lib/theme";
import { askAssistant, openImmersive, ui } from "@/lib/ui-store";
import { homeSections } from "@/lib/use-active-section";

type Command = { id: string; group: string; label: string; hint?: string; words?: string; Icon: LucideIcon; run: () => void | Promise<void> };

const PAGES = [
  { href: "/profile", label: "3D profile", words: "identity portrait human behind the code usman 3d interactive" },
  { href: "/projects", label: "All projects", words: "search filter compare" },
  { href: "/lab", label: "Engineering lab", words: "algorithm neural network request builder playground experiment" },
  { href: "/about", label: "About Usman", words: "profile approach engineer" },
  { href: "/experience", label: "Experience and résumé", words: "resume cv print education certifications internship work" },
  { href: "/contact", label: "Contact", words: "hire email message" },
];
const QUALITY: QualitySetting[] = ["auto", "cinematic", "balanced", "lite"];

const open = (url: string) => void window.open(url, "_blank", "noopener,noreferrer");

function Palette() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const { value: mode } = theme.useStore();
  const { quality, reduceMotion, sound } = settings.useStore();
  const go = (href: string) => () => router.push(href);

  const commands: Command[] = [
    ...PAGES.map((page) => ({ id: page.href, group: "Pages", label: page.label, words: page.words, Icon: Compass, run: go(page.href) })),
    ...projects.flatMap((project) => [
      { id: project.slug, group: "Projects", label: project.title, hint: "Case study", words: `${project.tags.join(" ")} ${project.kind}`, Icon: Box, run: go(`/projects/${project.slug}`) },
      { id: `${project.slug}-repo`, group: "Projects", label: `${project.title} source`, hint: "GitHub", words: "repository code", Icon: Code2, run: () => open(project.repo) },
      ...(project.demo ? [{ id: `${project.slug}-live`, group: "Projects", label: `${project.title} live site`, hint: "New tab", words: "demo open", Icon: ExternalLink, run: () => open(project.demo!) }] : []),
    ]),
    ...studios.map((studio) => ({ id: `studio-${studio.slug}`, group: "Project studios", label: studio.title, hint: "Try it", words: `demo run live interactive ${studio.experiences.map((item) => item.name).join(" ")}`, Icon: MonitorPlay, run: go(`/projects/${studio.slug}/studio`) })),
    ...skillUniverse.flatMap((group) => group.skills.filter((skill) => skill.projects?.length).map((skill) => ({ id: `skill-${skill.name}`, group: "Projects by technology", label: `Built with ${skill.name}`, words: group.title, Icon: Code2, run: go(`/projects?tech=${encodeURIComponent(skill.name)}`) }))),
    ...homeSections.map((section) => ({ id: `s-${section.id}`, group: "Homepage", label: section.label, words: "section", Icon: Compass, run: go(section.id === "top" ? "/" : `/#${section.id}`) })),
    ...immersiveScenes.map((scene) => ({ id: `i-${scene.id}`, group: "Immersive view", label: scene.label, words: "3d fullscreen scene immersive", Icon: Box, run: () => openImmersive(scene.id) })),
    { id: "ask", group: "Actions", label: "Ask the AI assistant", words: "chat question concierge", Icon: Bot, run: () => askAssistant() },
    { id: "theme", group: "Actions", label: mode === "dark" ? "Use the light theme" : "Use the dark theme", words: "dark light mode appearance", Icon: mode === "dark" ? Sun : Moon, run: toggleTheme },
    ...QUALITY.map((id) => ({ id: `q-${id}`, group: "Actions", label: `3D quality: ${id[0].toUpperCase()}${id.slice(1)}`, hint: quality === id ? "Current" : undefined, words: "performance graphics settings", Icon: Gauge, run: () => updateSettings({ quality: id }) })),
    { id: "motion", group: "Actions", label: reduceMotion ? "Allow motion" : "Reduce motion", words: "animation accessibility", Icon: PersonStanding, run: () => updateSettings({ reduceMotion: !reduceMotion }) },
    { id: "sound", group: "Actions", label: sound ? "Turn sound off" : "Turn sound on", words: "audio mute", Icon: Volume2, run: () => updateSettings({ sound: !sound }) },
    { id: "email", group: "Actions", label: "Copy email address", hint: profile.email, words: "contact", Icon: Copy, run: () => navigator.clipboard.writeText(profile.email).catch(() => {}) },
    { id: "mail", group: "Actions", label: "Write an email", words: "contact", Icon: Mail, run: () => window.location.assign(`mailto:${profile.email}`) },
    { id: "link", group: "Actions", label: "Copy link to this page", words: "share url", Icon: Share2, run: () => navigator.clipboard.writeText(window.location.href).catch(() => {}) },
    { id: "linkedin", group: "Actions", label: "LinkedIn", hint: "New tab", Icon: BriefcaseBusiness, run: () => open(profile.linkedin) },
    { id: "github", group: "Actions", label: "GitHub", hint: "New tab", Icon: Code2, run: () => open(profile.github) },
    { id: "up", group: "Actions", label: "Back to top", Icon: ArrowUp, run: scrollToTop },
  ];

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = commands
    .filter((command) => {
      const text = `${command.label} ${command.group} ${command.words ?? ""}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    // Without a query, the long technology list would bury everything else.
    .filter((command) => terms.length > 0 || command.group !== "Projects by technology");
  if (query.trim().length > 2) found.push({ id: "ask-query", group: "Assistant", label: `Ask the AI: “${query.trim()}”`, Icon: Bot, run: () => askAssistant(query.trim().slice(0, 400)) });
  const current = Math.min(index, found.length - 1);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [current, query]);

  const run = (command: Command) => {
    ui.set({ palette: false });
    void command.run();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowDown: current + 1, ArrowUp: current - 1 + found.length, Home: 0, End: found.length - 1 };
    if (event.key in steps && found.length && !(query && (event.key === "Home" || event.key === "End"))) {
      event.preventDefault();
      setIndex(steps[event.key] % found.length);
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing && found[current]) {
      event.preventDefault();
      run(found[current]);
    }
  };

  return (
    <div className="sheet mx-auto flex max-h-[min(34rem,80dvh)] w-[min(40rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-(--lift)">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={found[current] ? `command-${found[current].id}` : undefined}
          aria-label="Search projects, pages, skills and commands"
          placeholder="Search projects, pages, skills and commands"
          value={query}
          maxLength={400}
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
          }}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <button type="button" className="btn btn-line btn-small" onClick={() => ui.set({ palette: false })}>
          Close
        </button>
      </div>
      <div ref={list} id="palette-list" role="listbox" aria-label="Results" className="overflow-y-auto overscroll-contain p-2">
        {found.map((command, i) => (
          <div key={command.id} role="presentation">
            {command.group !== found[i - 1]?.group ? (
              <p role="presentation" className="px-3 pb-1 pt-3 text-[13px] text-muted">
                {command.group}
              </p>
            ) : null}
            <div
              id={`command-${command.id}`}
              role="option"
              aria-selected={i === current}
              onPointerMove={() => i !== current && setIndex(i)}
              onClick={() => run(command)}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 aria-selected:bg-accent-soft"
            >
              <command.Icon className={`size-4 shrink-0 ${i === current ? "text-accent" : "text-muted"}`} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{command.label}</span>
              {command.hint ? <span className="truncate text-[13px] text-muted">{command.hint}</span> : null}
            </div>
          </div>
        ))}
        {found.length === 0 ? <p className="px-3 py-10 text-center text-muted">Nothing matches. Try a technology, a project or a page name.</p> : null}
      </div>
      <p className="hidden border-t border-line px-4 py-2 text-[13px] text-muted sm:block" aria-hidden="true">
        Arrow keys to move, Enter to run, Esc to close
      </p>
    </div>
  );
}

export function CommandPalette() {
  const { palette } = ui.useStore();
  return (
    <Dialog open={palette} onClose={() => ui.set({ palette: false })} label="Search and commands" bare className="mt-[12dvh]">
      <Palette />
    </Dialog>
  );
}
