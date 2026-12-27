"use client";

import { Check, Loader2, Send } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { profile } from "@/data/profile";

type Status = "idle" | "sending" | "success" | "offline" | "error";
type Name = "name" | "email" | "message";
type Errors = Partial<Record<Name, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS: Record<Name, number> = { name: 100, email: 200, message: 5000 };

function validate(values: Record<Name, string>): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.message.trim().length < 10) errors.message = "Please write at least 10 characters.";
  return errors;
}

/**
 * Sends to Formspree. Success is shown only when Formspree confirms it. On any
 * failure the message stays in the form and an email link is offered.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const done = useRef<HTMLDivElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = { name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), message: String(data.get("message") ?? "") };

    const found = validate(values);
    setErrors(found);
    const first = (["name", "email", "message"] as const).find((key) => found[key]);
    if (first) return form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    if (!navigator.onLine) return setStatus("offline");

    setStatus("sending");
    try {
      const response = await fetch(profile.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error("Not delivered");
      form.reset();
      setStatus("success");
      requestAnimationFrame(() => done.current?.focus());
    } catch {
      setStatus(navigator.onLine ? "error" : "offline");
    }
  }

  if (status === "success") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="panel grid min-h-[26rem] place-content-center justify-items-center p-8 text-center outline-none">
        <span className="grid size-14 place-items-center rounded-full border-2 border-good text-good">
          <Check className="size-7" aria-hidden="true" />
        </span>
        <h3 className="title mt-5 text-2xl">Message sent</h3>
        <p className="mt-2 max-w-xs leading-7 text-muted">Thank you for writing. I will reply by email.</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-line mt-6">
          Write another
        </button>
      </div>
    );
  }

  const field = (name: Name, label: string, props: Record<string, unknown>) => {
    const Tag = name === "message" ? "textarea" : "input";
    return (
      <div>
        <label htmlFor={`contact-${name}`} className="mb-1.5 block text-sm font-medium">
          {label}
        </label>
        <Tag id={`contact-${name}`} name={name} maxLength={LIMITS[name]} required aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `contact-${name}-error` : undefined} className="field" {...props} />
        {errors[name] ? (
          <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-bad">
            {errors[name]}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <form onSubmit={submit} noValidate className="panel space-y-5 p-5 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "Name", { type: "text", autoComplete: "name" })}
        {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
      </div>
      {field("message", "Message", { rows: 6, placeholder: "What are you building, or hiring for?" })}
      {/* Spam trap read by Formspree. People never see or fill this. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Leave this field empty
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status === "error" || status === "offline" ? (
        <p role="alert" className="rounded-lg border border-bad/40 bg-bad-soft px-4 py-3 text-sm leading-6">
          {status === "offline" ? "You appear to be offline, so nothing was sent. Your message is still here." : "Your message was not delivered. It is still here, so you can try again or email "}
          {status === "error" ? (
            <a className="link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          ) : null}
          {status === "error" ? "." : null}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={status === "sending"} className="btn btn-solid">
          {status === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="text-sm text-muted">Delivered through Formspree to my inbox.</p>
      </div>
    </form>
  );
}
