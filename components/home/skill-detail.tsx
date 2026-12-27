import Link from "next/link";
import { TechIcon } from "@/components/ui/tech-icon";
import { projects } from "@/data/projects";
import type { Skill } from "@/data/skills";

/** What one technology does, and the repositories that show it. */
export function SkillNote({ skill, prompt }: { skill?: Skill; prompt: string }) {
  const related = projects.filter((project) => skill?.projects?.includes(project.slug));
  return (
    <div className="panel min-h-[8.5rem] p-4" aria-live="polite">
      {skill ? (
        <>
          <h4 className="font-medium">{skill.name}</h4>
          <p className="mt-1.5 leading-6 text-muted">{skill.note}</p>
          {related.length ? (
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="text-muted">Used in</span>
              {related.map((project) => (
                <Link key={project.slug} href={`/projects/${project.slug}`} className="link">
                  {project.title}
                </Link>
              ))}
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">No public repository shows this one yet.</p>
          )}
        </>
      ) : (
        <p className="text-muted">{prompt}</p>
      )}
    </div>
  );
}

/** A group's technologies as buttons. */
export function SkillChoices({ skills, picked, onPick }: { skills: Skill[]; picked: string | null; onPick: (name: string) => void }) {
  return (
    <ul className="grid grid-cols-1 gap-1.5 @sm:grid-cols-2">
      {skills.map((item) => (
        <li key={item.name}>
          <button type="button" className="choice h-full w-full !justify-start !whitespace-normal text-left" aria-pressed={picked === item.name} onClick={() => onPick(item.name)}>
            <TechIcon name={item.name} className="size-4 shrink-0 text-accent" />
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
