"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Loader2, Mail, Send } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Magnetic } from "@/components/ui/magnetic";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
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

/** Floating-label field. The label sits over the input until it is focused or filled. */
const fieldBase =
  "peer w-full rounded-2xl border bg-[var(--subtle-bg)] px-4 pb-2.5 pt-6 text-base text-foreground outline-none transition-[border-color,background-color,box-shadow] placeholder-transparent focus:border-accent focus:bg-accent/[0.05] focus:shadow-[0_0_0_4px_rgba(34,211,238,0.12)]";
const labelBase =
  "pointer-events-none absolute left-4 top-2 text-xs text-muted transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [copied, setCopied] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the mailto link still works */
    }
  }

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

  const linkClass = "group flex items-center gap-4 rounded-2xl border border-border bg-[var(--subtle-bg)] p-4 transition-colors hover:border-accent/40";

  return (
    <section id="contact" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-[36rem] max-w-4xl -translate-y-1/2 rounded-full bg-accent/[0.06] blur-3xl" aria-hidden="true" />
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading index="05" eyebrow="Contact" title={<>Let&apos;s build something <span className="serif text-gradient">useful</span></>}>
              Have a project, an AI integration to explore, or a role to discuss? Send a message and I will get back to you.
            </SectionHeading>
            <Reveal delay={0.2} className="mt-10 space-y-3">
              <div className={linkClass}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><Mail className="h-5 w-5" aria-hidden="true" /></span>
                <a href={`mailto:${profile.email}`} className="min-w-0 flex-1 break-all text-sm font-medium transition-colors hover:text-accent-strong sm:text-base">{profile.email}</a>
                <button type="button" onClick={copyEmail} aria-label={copied ? "Email copied" : "Copy email address"} className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-[var(--subtle-hover)] hover:text-accent">
                  {copied ? <Check className="h-4 w-4 text-teal" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                </button>
                <span className="sr-only" role="status">{copied ? "Email address copied" : ""}</span>
              </div>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><Linkedin className="h-5 w-5" aria-hidden="true" /></span>
                <span className="flex-1 font-medium">LinkedIn</span>
                <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><Github className="h-5 w-5" aria-hidden="true" /></span>
                <span className="flex-1 font-medium">GitHub</span>
                <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-9">
            <AnimatePresence mode="wait" initial={false}>
              {status === "success" ? (
                <motion.div key="ok" ref={successRef} tabIndex={-1} role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex min-h-[26rem] flex-col items-center justify-center text-center outline-none">
                  <svg viewBox="0 0 64 64" className="h-20 w-20" fill="none" aria-hidden="true">
                    <motion.circle cx="32" cy="32" r="28" stroke="#22d3ee" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
                    <motion.path d="M20 33l8 8 16-17" stroke="#5eead4" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.55 }} />
                  </svg>
                  <h3 className="mt-6 text-2xl font-semibold">Message sent</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-muted">Thanks for reaching out. I will reply as soon as I can.</p>
                  <button type="button" onClick={() => setStatus("idle")} className="btn-ghost mt-8">Send another message</button>
                </motion.div>
              ) : (
                <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubmit} noValidate className="space-y-4" aria-describedby={status === "error" ? "form-error" : undefined}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="relative">
                        <input id="name" name="name" type="text" autoComplete="name" placeholder="Your name" aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? "name-error" : undefined} className={`${fieldBase} ${errors.name ? "border-red-400/70" : "border-border"}`} />
                        <label htmlFor="name" className={labelBase}>Name</label>
                      </div>
                      {errors.name ? <p id="name-error" className="mt-1.5 text-sm text-red-300">{errors.name}</p> : null}
                    </div>
                    <div>
                      <div className="relative">
                        <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? "email-error" : undefined} className={`${fieldBase} ${errors.email ? "border-red-400/70" : "border-border"}`} />
                        <label htmlFor="email" className={labelBase}>Email</label>
                      </div>
                      {errors.email ? <p id="email-error" className="mt-1.5 text-sm text-red-300">{errors.email}</p> : null}
                    </div>
                  </div>
                  <div>
                    <div className="relative">
                      <textarea id="message" name="message" rows={6} placeholder="Tell me about your project or role…" aria-invalid={errors.message ? true : undefined} aria-describedby={errors.message ? "message-error" : undefined} className={`${fieldBase} resize-y ${errors.message ? "border-red-400/70" : "border-border"}`} />
                      <label htmlFor="message" className={labelBase}>Message</label>
                    </div>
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
                    <p id="form-error" role="alert" className="rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                      Something went wrong sending your message. Please try again, or email me at{" "}
                      <a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a>.
                    </p>
                  ) : null}

                  <Magnetic strength={0.2}>
                    <button type="submit" disabled={status === "sending"} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                      {status === "sending" ? (
                        <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…</>
                      ) : (
                        <><Send className="h-4 w-4" aria-hidden="true" /> Send message</>
                      )}
                    </button>
                  </Magnetic>
                  <p className="sr-only" aria-live="polite">{status === "sending" ? "Sending your message" : ""}</p>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
