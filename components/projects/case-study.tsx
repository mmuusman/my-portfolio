import type { Project } from "@/data/projects";

type Item = { title: string; text: string };

function Items({ items }: { items: Item[] }) {
  return (
    <dl className="mt-5 divide-y divide-line border-y border-line">
      {items.map((item) => (
        <div key={item.title} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[15rem_1fr]">
          <dt className="font-medium">{item.title}</dt>
          <dd className="leading-7 text-muted">{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The written part of a project, shared by its page and the quick view. */
export function CaseStudy({ project, level: Heading = "h2" }: { project: Project; level?: "h2" | "h3" }) {
  const { caseStudy } = project;
  const heading = "title text-2xl";
  return (
    <div className="space-y-12">
      <section>
        <Heading className={heading}>What it does</Heading>
        <p className="prose-body mt-3">{caseStudy.overview}</p>
        <Items items={caseStudy.features} />
      </section>
      <section>
        <Heading className={heading}>Engineering decisions</Heading>
        <Items items={caseStudy.decisions} />
      </section>
      <section>
        <Heading className={heading}>Scope and limits</Heading>
        <ul className="mt-4 space-y-3">
          {caseStudy.limits.map((limit) => (
            <li key={limit} className="border-l-2 border-violet pl-4 leading-7 text-muted">
              {limit}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">
          Facts read from {caseStudy.verifiedAt.includes(" ") ? caseStudy.verifiedAt : <>commit <span className="font-mono text-[13px]">{caseStudy.verifiedAt}</span></>} of the public repository.
        </p>
      </section>
    </div>
  );
}
