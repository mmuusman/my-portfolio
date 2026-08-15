import { ArrowUpRight, Github } from "lucide-react";

// GitHub API se aane wale data ki type
type GithubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  topics: string[];
  language: string | null;
};

export async function Projects() {
  // GitHub API se repositories fetch kar rahe hain
  const response = await fetch(
    "https://api.github.com/users/MMuUsman/repos?sort=updated&per_page=6",
    { next: { revalidate: 3600 } }
  );

  const repos: GithubRepo[] = await response.json();

  // Agar API fail ho jaye ya rate limit lag jaye
  if (!Array.isArray(repos)) {
    return null;
  }

  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
      <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 font-mono text-sm text-accent">// github repositories</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            My Latest Work
          </h2>
        </div>
        <a
          href="https://github.com/MMuUsman?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-accent"
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          <span>View all on GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {repos.map((repo) => (
          <article
            key={repo.id}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card/60 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/10"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-semibold tracking-tight capitalize">
                  {repo.name.replace(/-/g, " ")}
                </h3>
                
                {/* Links ko ab title ke samne upar shift kar diya hai */}
                <div className="flex shrink-0 items-center gap-3">
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${repo.name} source code`}
                    className="text-muted transition-colors hover:text-accent"
                  >
                    <Github className="h-5 w-5" aria-hidden="true" />
                  </a>
                  {repo.homepage && (
                    <a
                      href={repo.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${repo.name} live demo`}
                      className="text-muted transition-colors hover:text-accent"
                    >
                      <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
              
              <p className="mt-3 text-pretty text-sm leading-relaxed text-muted line-clamp-3">
                {repo.description || "No description provided for this repository."}
              </p>
            </div>
            
            <ul className="mt-6 flex flex-wrap gap-2">
              {repo.language && (
                <li className="rounded-full border border-border bg-accent/10 px-2.5 py-1 font-mono text-[11px] text-accent">
                  {repo.language}
                </li>
              )}
              {repo.topics?.slice(0, 3).map((topic) => (
                <li
                  key={topic}
                  className="rounded-full border border-border bg-background/50 px-2.5 py-1 font-mono text-[11px] text-muted"
                >
                  {topic}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}