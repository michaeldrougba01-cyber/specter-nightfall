"use client";

import { useState } from "react";
import Eyebrow from "@/components/Eyebrow";

const CATEGORIES = [
  { value: "infrastructure", label: "Infrastructure" },
  { value: "financial", label: "Financial" },
  { value: "identity", label: "Identity" },
  { value: "communications", label: "Communications" },
  { value: "malware", label: "Malware / Tooling" },
  { value: "other", label: "Other" },
];

export default function SubmitLeadPage() {
  const [anonymous, setAnonymous] = useState(true);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get("title"),
      description: form.get("description"),
      sourceUrl: form.get("sourceUrl") || "",
      category: form.get("category"),
      confidence: form.get("confidence"),
      anonymous,
      contactInfo: anonymous ? "" : form.get("contactInfo") || "",
    };

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setStatus("done");
      (e.target as HTMLFormElement).reset();
    } else {
      const body = await res.json().catch(() => ({}));
      setError(body?.error || "Submission failed. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <Eyebrow>Lead Intake</Eyebrow>
      <h1 className="mt-4 text-3xl font-bold text-bone">Submit a Lead</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        Share what you found. A lead is a starting point for investigators, not a
        conclusion — every submission is reviewed before any part of it is acted on.
      </p>

      <div className="mt-6 grain-border rounded-sm border-l-2 border-l-alert/70 bg-panel p-4 text-xs leading-relaxed text-mute">
        <strong className="text-alert">Note:</strong> Submissions are tips. They are{" "}
        <strong className="text-bone">not</strong> automatically treated as verified
        evidence, published, or attributed to any individual until an investigator
        reviews and confirms them.
      </div>

      {status === "done" ? (
        <div className="mt-10 grain-border rounded-sm bg-panel p-8 text-center">
          <p className="text-signal">Lead received.</p>
          <p className="mt-2 text-sm text-mute">
            Thank you — it's now in the review queue. It will not appear publicly
            unless and until it's verified.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <Field label="Lead title" required>
            <input name="title" required maxLength={160} className="input" placeholder="Short, specific summary" />
          </Field>

          <Field label="Description" required>
            <textarea
              name="description" required minLength={20} maxLength={5000} rows={6}
              className="input" placeholder="What did you find? Include as much context as you can."
            />
          </Field>

          <Field label="Source URL" hint="Optional — where this lead comes from">
            <input name="sourceUrl" type="url" className="input" placeholder="https://" />
          </Field>

          <Field label="Category" required>
            <select name="category" required className="input" defaultValue="">
              <option value="" disabled>Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </Field>

          <Field label="Confidence level" required hint="Your own confidence in this lead">
            <div className="flex gap-3">
              {["LOW", "MEDIUM", "HIGH"].map((lvl) => (
                <label key={lvl} className="flex items-center gap-2 text-xs uppercase tracking-widest text-mute">
                  <input type="radio" name="confidence" value={lvl} required className="accent-violet" defaultChecked={lvl === "LOW"} />
                  {lvl}
                </label>
              ))}
            </div>
          </Field>

          <Field label="Evidence / files" hint="Attach after submission — an investigator will follow up for files if useful">
            <p className="text-xs text-mute/70">
              This intake form collects written leads. If you have files or screenshots to
              share, mention that in your description and an investigator can arrange
              secure delivery.
            </p>
          </Field>

          <div className="rounded-sm border border-hairline bg-panel p-4">
            <label className="flex items-start gap-3 text-sm text-bone">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="mt-1 accent-violet"
              />
              <span>
                Submit anonymously
                <span className="mt-1 block text-xs text-mute">
                  No contact information will be collected or stored.
                </span>
              </span>
            </label>

            {!anonymous && (
              <div className="mt-4">
                <Field label="Contact information" hint="Optional — email or handle, visible only to investigators">
                  <input name="contactInfo" className="input" placeholder="you@example.com" />
                </Field>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-sm border border-alert/50 bg-alert/10 p-3 text-xs text-alert">{error}</p>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full rounded-sm bg-violet px-6 py-3 text-xs font-semibold uppercase tracking-widest text-void transition hover:bg-violet-glow disabled:opacity-50"
          >
            {status === "submitting" ? "Submitting…" : "Submit Lead"}
          </button>
        </form>
      )}
    </div>
  );
}

function Field({
  label, children, required, hint,
}: { label: string; children: React.ReactNode; required?: boolean; hint?: string }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-mute">
        {label} {required && <span className="text-alert">*</span>}
      </span>
      {hint && <span className="mt-0.5 block text-[11px] text-mute/60">{hint}</span>}
      <div className="mt-2">{children}</div>
    </label>
  );
}
