const groups = [
  ["Web development", "React.js", "Next.js", "JavaScript", "TypeScript", "HTML", "CSS", "Node.js", "REST APIs"],
  ["AI & mobile", "LLM APIs", "Generative AI", "RAG", "Flutter", "React Native"],
  ["Tools & workflow", "Firebase", "Git", "GitHub", "VS Code", "Vercel", "Figma", "Stitch", "Cursor", "v0.dev", "Replit"],
];

export function Stack() {
  return (
    <section id="stack" className="scroll-mt-24 border-y border-border/70 bg-[#111315] px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl"><div className="grid gap-12 lg:grid-cols-[.7fr_1.3fr]"><div><p className="font-mono text-xs uppercase tracking-[.25em] text-accent">05 / Toolkit</p><h2 className="mt-5 text-4xl tracking-tight sm:text-6xl">Tools I use to<br /><span className="text-white/40">make things real.</span></h2></div><div className="grid gap-0 border-t border-border">{groups.map(([title, ...items]) => <div key={title} className="grid gap-5 border-b border-border py-7 sm:grid-cols-[170px_1fr]"><h3 className="text-xs uppercase tracking-[.18em] text-muted">{title}</h3><div className="flex flex-wrap gap-x-5 gap-y-3">{items.map((item) => <span key={item} className="text-lg tracking-tight text-white/80">{item}</span>)}</div></div>)}</div></div></div>
    </section>
  );
}
