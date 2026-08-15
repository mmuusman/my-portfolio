"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Github, Linkedin, Mail } from "lucide-react";

const phrases = [
  "Full Stack Web Developer",
  "React & Next.js Specialist",
  "Node.js Backend Engineer",
  "UI/UX Enthusiast",
];

function useTypewriter(words: string[]) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[index % words.length];
    let timeout: ReturnType<typeof setTimeout>;

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), 1600);
    } else if (deleting && text === "") {
      setDeleting(false);
      setIndex((i) => i + 1);
    } else {
      timeout = setTimeout(
        () => {
          setText((prev) =>
            deleting
              ? current.slice(0, prev.length - 1)
              : current.slice(0, prev.length + 1),
          );
        },
        deleting ? 45 : 90,
      );
    }

    return () => clearTimeout(timeout);
  }, [text, deleting, index, words]);

  return text;
}

const socials = [
  { label: "GitHub", href: "https://github.com/MMuUsman", icon: Github },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mian-muhammad-usman-9b2919228/", icon: Linkedin },
  { label: "Email", href: "#contact", icon: Mail },
];

export function Hero() {
  const typed = useTypewriter(phrases);

  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-24"
    >
      <div className="bg-aurora pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs text-muted backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Available for freelance work
        </span>

        <h1 className="animate-fade-up text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Hi, I&apos;m Mian Muhammad Usman
        </h1>

        <p className="animate-fade-up mt-4 flex min-h-[2.2rem] items-center justify-center font-mono text-lg text-accent sm:text-2xl">
          <span>{typed}</span>
          <span className="caret ml-0.5 inline-block h-6 w-[2px] bg-accent align-middle sm:h-7" />
        </p>

        <p className="animate-fade-up mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          I design and build fast, accessible, end-to-end web applications —
          from pixel-perfect interfaces to resilient APIs and databases.
        </p>

        <div className="animate-fade-up mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="#projects"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-transform hover:scale-[1.03]"
          >
            View my work
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/50 px-6 py-3 text-sm font-medium text-foreground backdrop-blur transition-colors hover:bg-white/5"
          >
            Get in touch
          </a>
        </div>

        <div className="animate-fade-up mt-10 flex items-center gap-2">
          {socials.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              aria-label={label}
              className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card/50 text-muted backdrop-blur transition-colors hover:border-accent/50 hover:text-accent"
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
