"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2, Mail, MapPin, Send } from "lucide-react";
import { submitContact, type ContactState } from "@/app/actions";

const initialState: ContactState = { status: "idle", message: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Sending...
        </>
      ) : (
        <>
          <Send className="h-4 w-4" aria-hidden="true" />
          Send message
        </>
      )}
    </button>
  );
}

export function Contact() {
  const [state, formAction] = useActionState(submitContact, initialState);

  return (
    <section id="contact" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-24">
      <div className="overflow-hidden rounded-3xl border border-border bg-card/60">
        <div className="grid md:grid-cols-[1fr_1.2fr]">
          <div className="bg-aurora relative border-b border-border p-8 md:border-b-0 md:border-r">
            <p className="mb-3 font-mono text-sm text-accent">// contact</p>
            <h2 className="text-balance text-3xl font-semibold tracking-tight">
              Let&apos;s build something great.
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted">
              Have a project in mind or just want to say hi? Drop me a message
              and I&apos;ll get back to you.
            </p>

            <ul className="mt-8 space-y-4 text-sm">
              <li className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-accent">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-muted">hello@usman.dev</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-accent">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-muted">Remote · Worldwide</span>
              </li>
            </ul>
          </div>

          <div className="p-8">
            {state.status === "success" ? (
              <div
                className="flex h-full flex-col items-center justify-center text-center"
                role="status"
              >
                <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="mt-4 text-lg font-medium">Message sent!</p>
                <p className="mt-2 text-pretty text-sm text-muted">
                  {state.message}
                </p>
              </div>
            ) : (
              <form action={formAction} className="flex flex-col gap-4" noValidate>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-sm font-medium">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Jane Doe"
                    className="rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
                  />
                  {state.errors?.name && (
                    <p className="text-xs text-red-400">{state.errors.name}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-sm font-medium">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="jane@example.com"
                    className="rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
                  />
                  {state.errors?.email && (
                    <p className="text-xs text-red-400">{state.errors.email}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="message" className="text-sm font-medium">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder="Tell me about your project..."
                    className="resize-none rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
                  />
                  {state.errors?.message && (
                    <p className="text-xs text-red-400">
                      {state.errors.message}
                    </p>
                  )}
                </div>

                {state.status === "error" && !state.errors && (
                  <p className="text-sm text-red-400">{state.message}</p>
                )}

                <SubmitButton />
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
