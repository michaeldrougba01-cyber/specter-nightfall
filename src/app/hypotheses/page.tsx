"use client";

import { useEffect, useState } from "react";
import Eyebrow from "@/components/Eyebrow";
import { ConfidenceBadge, HypothesisStatusBadge } from "@/components/Badges";

type Hypothesis = {
  id: string;
  title: string;
  description: string;
  supportingEvidence: string;
  counterEvidence: string | null;
  confidence: "LOW" | "MEDIUM" | "HIGH";
  status: "UNVERIFIED" | "INVESTIGATING" | "SUPPORTED" | "DISPROVED";
  submittedBy: string | null;
  createdAt: string;
};

export default function HypothesesPage() {
  const [hypotheses, setHypotheses] = useState<Hypothesis[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");

  useEffect(() => {
    fetch("/api/hypotheses").then((r) => r.json()).then((d) => setHypotheses(d.hypotheses));
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitStatus("submitting");
    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get("title"),
      description: form.get("description"),
      supportingEvidence: form.get("supportingEvidence"),
      counterEvidence: form.get("counterEvidence") || "",
      confidence: form.get("confidence"),
      submittedBy: form.get("submittedBy") || "",
    };
    const res = await fetch("/api/hypotheses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setSubmitStatus("done");
      (e.target as HTMLFormElement).reset();
    } else {
      setSubmitStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Eyebrow>Community Theories</Eyebrow>
          <h1 className="mt-4 text-3xl font-bold text-bone">Hypotheses</h1>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="rounded-sm border border-violet/60 px-5 py-2.5 text-xs uppercase tracking-widest text-violet-glow hover:border-signal hover:text-signal"
        >
          {showForm ? "Close" : "Propose a Hypothesis"}
        </button>
      </div>

      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        A hypothesis is a theory to be tested, not a conclusion. Every entry here has been
        published by the investigation team along with its status — none identify or
        accuse a specific individual.
      </p>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-8 grain-border space-y-5 rounded-sm bg-panel p-6">
          {submitStatus === "done" ? (
            <p className="text-sm text-signal">
              Hypothesis received — it will appear here once reviewed and published.
            </p>
          ) : (
            <>
              <F label="Title"><input name="title" required maxLength={160} className="input" /></F>
              <F label="Description"><textarea name="description" required minLength={20} rows={4} className="input" /></F>
              <F label="Supporting evidence"><textarea name="supportingEvidence" required minLength={10} rows={3} className="input" /></F>
              <F label="Counter-evidence" hint="Optional">
                <textarea name="counterEvidence" rows={3} className="input" />
              </F>
              <F label="Confidence level">
                <div className="flex gap-3">
                  {["LOW", "MEDIUM", "HIGH"].map((lvl) => (
                    <label key={lvl} className="flex items-center gap-2 text-xs uppercase tracking-widest text-mute">
                      <input type="radio" name="confidence" value={lvl} required className="accent-violet" defaultChecked={lvl === "LOW"} />
                      {lvl}
                    </label>
                  ))}
                </div>
              </F>
              <F label="Display name" hint="Optional — leave blank to stay anonymous">
                <input name="submittedBy" maxLength={80} className="input" />
              </F>
              <button
                type="submit"
                disabled={submitStatus === "submitting"}
                className="rounded-sm bg-violet px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-void hover:bg-violet-glow disabled:opacity-50"
              >
                {submitStatus === "submitting" ? "Submitting…" : "Submit Hypothesis"}
              </button>
            </>
          )}
        </form>
      )}

      <div className="mt-10 space-y-5">
        {hypotheses === null && <p className="text-sm text-mute">Loading…</p>}
        {hypotheses?.length === 0 && (
          <p className="text-sm text-mute">No hypotheses have been published yet.</p>
        )}
        {hypotheses?.map((h) => (
          <div key={h.id} className="grain-border rounded-sm bg-panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-bone">{h.title}</h2>
              <div className="flex items-center gap-2">
                <HypothesisStatusBadge status={h.status} />
                <ConfidenceBadge level={h.confidence} />
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-mute">{h.description}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-signal">Supporting evidence</p>
                <p className="mt-1 text-xs leading-relaxed text-mute">{h.supportingEvidence}</p>
              </div>
              {h.counterEvidence && (
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-alert">Counter-evidence</p>
                  <p className="mt-1 text-xs leading-relaxed text-mute">{h.counterEvidence}</p>
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between text-[11px] text-mute/70">
              <span>{h.submittedBy ? `Submitted by ${h.submittedBy}` : "Submitted anonymously"}</span>
              <span>{new Date(h.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function F({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-mute">{label}</span>
      {hint && <span className="mt-0.5 block text-[11px] text-mute/60">{hint}</span>}
      <div className="mt-2">{children}</div>
    </label>
  );
}
