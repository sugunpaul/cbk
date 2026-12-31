"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PromiseCard } from "@/lib/types";
import { EARLIEST_DOB, LIMITS, todayInIndia, validateDetails, type Field, type FieldErrors } from "@/lib/validation";

const FIELDS: Field[] = ["fullName", "dateOfBirth", "location", "consentGiven"];
const TIMEOUT_MS = 35_000;

export function DetailsForm({ onSaved }: { onSaved: (card: PromiseCard) => void }) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus(), []);

  function read() {
    const data = new FormData(form.current!);
    return {
      fullName: data.get("fullName"),
      dateOfBirth: data.get("dateOfBirth"),
      location: data.get("location"),
      consentGiven: data.get("consentGiven") === "yes",
      cbk_hp: data.get("cbk_hp"),
    };
  }

  function showErrors(next: FieldErrors) {
    setErrors(next);
    const first = FIELDS.find((field) => next[field]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  /** Checks one field when the visitor leaves it or corrects it. */
  function check(field: Field) {
    const result = validateDetails(read());
    setErrors((current) => ({ ...current, [field]: result.ok ? undefined : result.errors[field] }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (status !== "idle") return;
    setProblem("");

    const details = read();
    const result = validateDetails(details);
    if (!result.ok) return showErrors(result.errors);
    setErrors({});
    setStatus("saving");

    try {
      const response = await fetch("/api/promise-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = await response.json();
      // Success is sent only when MongoDB holds this person's record.
      if (response.ok && body.promise) {
        setStatus("saved");
        setTimeout(() => onSaved(body), 900);
        return;
      }
      setStatus("idle");
      if (body.errors) showErrors(body.errors);
      setProblem(body.message ?? "We couldn't save your details just now. Please try again.");
    } catch {
      setStatus("idle");
      setProblem("We couldn't reach our server. Check your connection and try again. Your details are still filled in.");
    }
  }

  const describe = (field: Field, hint?: string) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": [hint, errors[field] && `${field}-error`].filter(Boolean).join(" ") || undefined,
    onBlur: (event: { target: { value: string } }) => {
      if (event.target.value) check(field);
    },
    onChange: () => {
      if (errors[field]) check(field);
    },
  });
  const errorText = (field: Field) =>
    errors[field] && <p className="field-error" id={`${field}-error`}>{errors[field]}</p>;

  return (
    <main className="form-step">
      <form ref={form} className="glass" onSubmit={submit} noValidate>
        <h1 ref={heading} tabIndex={-1}>Let’s personalize your promise card</h1>
        <p className="form-te" lang="te">మీ కోసం ప్రత్యేకమైన దేవుని వాగ్దాన కార్డు సిద్ధం చేద్దాం.</p>

        <div className="field">
          <label htmlFor="fullName">Full Name <span lang="te">పూర్తి పేరు</span></label>
          <input id="fullName" name="fullName" type="text" autoComplete="name" autoCapitalize="words"
            maxLength={LIMITS.nameMax} required {...describe("fullName")} />
          {errorText("fullName")}
        </div>

        <div className="field">
          <label htmlFor="dateOfBirth">Date of Birth <span lang="te">పుట్టిన తేదీ</span></label>
          <input id="dateOfBirth" name="dateOfBirth" type="date" autoComplete="bday"
            min={EARLIEST_DOB} max={todayInIndia()} suppressHydrationWarning required {...describe("dateOfBirth")} />
          {errorText("dateOfBirth")}
        </div>

        <div className="field">
          <label htmlFor="location">Your Location <span lang="te">మీ ప్రాంతం</span></label>
          <input id="location" name="location" type="text" autoComplete="address-level2" autoCapitalize="words"
            maxLength={LIMITS.locationMax} required {...describe("location", "location-hint")} />
          <p className="hint" id="location-hint">City, town or village</p>
          {errorText("location")}
        </div>

        <div className="trap" aria-hidden="true">
          <label htmlFor="cbk_hp">Leave this empty</label>
          <input id="cbk_hp" name="cbk_hp" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="field consent">
          <input id="consentGiven" name="consentGiven" type="checkbox" value="yes" required
            aria-invalid={Boolean(errors.consentGiven)}
            aria-describedby={`privacy-note${errors.consentGiven ? " consentGiven-error" : ""}`}
            onChange={() => check("consentGiven")} />
          <label htmlFor="consentGiven">
            I agree to share these details with Chitti Bible Kathalu for this New Year Bible Promise Card experience.
          </label>
          {errorText("consentGiven")}
        </div>

        <p className="privacy-note" id="privacy-note">
          We store your details securely and use them only for this experience. We won’t send you channel
          messages unless you separately agree. If you’re under 18, ask a parent or guardian to fill this in.
          You can <Link href="/privacy" target="_blank">delete your details</Link> at any time.
        </p>

        <p className="form-problem" role="alert">{problem}</p>

        <button type="submit" className="gold-button" disabled={status !== "idle"}>
          {status === "saving" && <span className="spinner" aria-hidden="true" />}
          {status === "idle" ? "Continue to my promise" : status === "saving" ? "Saving your details…" : "Saved. Opening your card…"}
        </button>
        <p className="sr-only" role="status">
          {status === "saving" ? "Saving your details" : status === "saved" ? "Saved. Opening your card" : ""}
        </p>
      </form>
    </main>
  );
}
