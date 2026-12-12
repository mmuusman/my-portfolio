"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Github, Linkedin, Loader2, Mail, Send } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { profile } from "@/data/profile";

type Status = "idle" | "sending" | "success" | "error";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: { name: string; email: string; message: string }): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.message.trim().length < 10) errors.message = "Please write at least 10 characters.";
  return errors;
}

const fieldClass =
  "mt-2 w-full rounded-md border bg-background px-4 py-3 text-base text-foreground outline-none transition-colors placeholder:text-muted/60 focus:border-accent";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const successRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    };

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = (["name", "email", "message"] as const).find((key) => found[key]);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(profile.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (!response.ok) throw new Error("Form submission failed");
      form.reset();
      setStatus("success");
      requestAnimationFrame(() => successRef.current?.focus());
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="scroll-mt-20 border-t border-border bg-surface/40 px-5 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <SectionHeading eyebrow="Contact" title="Let’s build something useful.">
              Have a project, an AI integration to explore, or a role to discuss? Send a message and I will get back to you.
            </SectionHeading>
            <ul className="mt-8 space-y-1 text-sm">
              <li>
                <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-3 py-2 text-foreground transition-colors hover:text-accent">
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" /> {profile.email}
                </a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 py-2 text-foreground transition-colors hover:text-accent">
                  <Linkedin className="h-4 w-4 text-accent" aria-hidden="true" /> LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 py-2 text-foreground transition-colors hover:text-accent">
                  <Github className="h-4 w-4 text-accent" aria-hidden="true" /> GitHub
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={80} className="rounded-xl border border-border bg-surface p-6 sm:p-8">
            {status === "success" ? (
              <div ref={successRef} tabIndex={-1} role="status" className="flex min-h-[340px] flex-col items-center justify-center text-center outline-none">
                <CheckCircle2 className="h-10 w-10 text-accent" aria-hidden="true" />
                <h3 className="mt-5 text-xl font-semibold">Message sent</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-muted">Thanks for reaching out. I will reply as soon as I can.</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-7 rounded-md border border-border px-4 py-2 text-sm text-foreground transition-colors hover:border-accent/60 hover:text-accent"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-describedby={status === "error" ? "form-error" : undefined}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="text-sm font-medium text-foreground">Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      className={`${fieldClass} ${errors.name ? "border-red-400/70" : "border-border"}`}
                    />
                    {errors.name ? <p id="name-error" className="mt-1.5 text-sm text-red-300">{errors.name}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="email" className="text-sm font-medium text-foreground">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      className={`${fieldClass} ${errors.email ? "border-red-400/70" : "border-border"}`}
                    />
                    {errors.email ? <p id="email-error" className="mt-1.5 text-sm text-red-300">{errors.email}</p> : null}
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="text-sm font-medium text-foreground">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    placeholder="Tell me about your project or role…"
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={errors.message ? "message-error" : undefined}
                    className={`${fieldClass} resize-y ${errors.message ? "border-red-400/70" : "border-border"}`}
                  />
                  {errors.message ? <p id="message-error" className="mt-1.5 text-sm text-red-300">{errors.message}</p> : null}
                </div>

                {/* Spam trap read by Formspree: real visitors never see or fill this. */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label>
                    Leave this field empty
                    <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                {status === "error" ? (
                  <p id="form-error" role="alert" className="rounded-md border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                    Something went wrong sending your message. Please try again, or email me at{" "}
                    <a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a>.
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "sending" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" /> Send message
                    </>
                  )}
                </button>
                <p className="sr-only" aria-live="polite">{status === "sending" ? "Sending your message" : ""}</p>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
