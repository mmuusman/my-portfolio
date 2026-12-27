import { ExternalLink } from "lucide-react";
import { projectBySlug } from "@/data/projects";

const ROWS: [string, string, string][] = [
  ["Runs", "In Jupyter, with a Python kernel", "In your browser, as TypeScript"],
  ["8-puzzle", "Breadth-first search with a solvability check", "The same two, with A* added for comparison"],
  ["Depth against effort", "One task tables and plots it for random boards", "Computed live from boards your browser solves"],
  ["Vacuum world", "Reflex, random and model-based agents, and a 3 × 3 grid", "Reflex, random and model-based agents in two rooms"],
];

/** Keeps the coursework and its port apart. */
export function NotebookNote() {
  const project = projectBySlug("ai-labs-python")!;
  return (
    <section aria-labelledby="notebook-title">
      <h3 id="notebook-title" className="title text-xl">
        The notebooks and this port
      </h3>
      <p className="mt-2 max-w-2xl leading-7 text-muted">
        The coursework is three Python notebooks. This page does not run them. It runs a port of their logic, written for this site.{" "}
        <a href={project.repo} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
          Read the notebooks <ExternalLink className="size-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </p>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="group" aria-label="Comparison of the notebooks and this port">
        <table className="w-full min-w-[34rem] text-left text-sm leading-6">
          <thead className="text-muted">
            <tr className="border-b border-line-strong">
              <td className="w-40 py-2" />
              <th className="py-2 pr-4 font-normal">Python notebooks</th>
              <th className="py-2 font-normal">This studio</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([name, notebook, port]) => (
              <tr key={name} className="border-b border-line align-top">
                <th scope="row" className="py-2.5 pr-4 font-medium">
                  {name}
                </th>
                <td className="py-2.5 pr-4 text-muted">{notebook}</td>
                <td className="py-2.5 text-muted">{port}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
