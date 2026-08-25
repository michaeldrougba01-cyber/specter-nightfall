"use client";

import { useEffect, useState, useCallback } from "react";
import { ConfidenceBadge, HypothesisStatusBadge, VerificationBadge } from "@/components/Badges";

type Hypothesis = {
  id: string; title: string; description: string; supportingEvidence: string;
  counterEvidence: string | null; confidence: "LOW" | "MEDIUM" | "HIGH";
  status: string; state: string; submittedBy: string | null; createdAt: string;
};

const STATUSES = ["UNVERIFIED", "INVESTIGATING", "SUPPORTED", "DISPROVED"];
const STATES = ["INTERNAL", "UNDER_REVIEW", "PUBLIC", "VERIFIED"];

export default function OwnerHypothesesPage() {
  const [items, setItems] = useState<Hypothesis[] | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/owner/hypotheses");
    const data = await res.json();
    setItems(data.hypotheses);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function patch(id: string, body: object) {
    await fetch(`/api/owner/hypotheses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    load();
  }

  async function createHypothesis(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await fetch("/api/owner/hypotheses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        supportingEvidence: form.get("supportingEvidence"),
        counterEvidence: form.get("counterEvidence") || "",
        confidence: form.get("confidence"),
        submittedBy: form.get("submittedBy") || "",
      }),
    });
    (e.target as HTMLFormElement).reset();
    setShowForm(false);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-bone">Hypotheses</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="rounded-sm border border-violet/60 px-4 py-2 text-xs uppercase tracking-widest text-violet-glow hover:border-signal hover:text-signal"
        >
          {showForm ? "Close" : "New Hypothesis"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={createHypothesis} className="mt-6 grain-border space-y-4 rounded-sm bg-panel p-5">
          <input name="title" required placeholder="Title" className="input" />
          <textarea name="description" required rows={3} placeholder="Description" className="input" />
          <textarea name="supportingEvidence" required rows={2} placeholder="Supporting evidence" className="input" />
          <textarea name="counterEvidence" rows={2} placeholder="Counter-evidence (optional)" className="input" />
          <div className="flex gap-3">
            {["LOW", "MEDIUM", "HIGH"].map((lvl) => (
              <label key={lvl} className="flex items-center gap-2 text-xs uppercase tracking-widest text-mute">
                <input type="radio" name="confidence" value={lvl} required className="accent-violet" defaultChecked={lvl === "LOW"} />
                {lvl}
              </label>
            ))}
          </div>
          <input name="submittedBy" placeholder="Attributed to (optional)" className="input" />
          <button type="submit" className="rounded-sm bg-violet px-5 py-2 text-xs font-semibold uppercase tracking-widest text-void hover:bg-violet-glow">
            Create (Internal)
          </button>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {items === null && <p className="text-sm text-mute">Loading…</p>}
        {items?.map((h) => (
          <div key={h.id} className="grain-border rounded-sm bg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-bone">{h.title}</h2>
              <div className="flex gap-2">
                <VerificationBadge state={h.state as any} />
                <HypothesisStatusBadge status={h.status as any} />
                <ConfidenceBadge level={h.confidence} />
              </div>
            </div>
            <p className="mt-2 text-xs text-mute">{h.description}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-mute">Status:</span>
              {STATUSES.map((s) => (
                <button key={s} onClick={() => patch(h.id, { status: s })}
                  className={`rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-widest ${h.status === s ? "border-signal text-signal" : "border-hairline text-mute hover:border-violet/60 hover:text-violet-glow"}`}>
                  {s}
                </button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-mute">Visibility:</span>
              {STATES.map((s) => (
                <button key={s} onClick={() => patch(h.id, { state: s })}
                  className={`rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-widest ${h.state === s ? "border-signal text-signal" : "border-hairline text-mute hover:border-violet/60 hover:text-violet-glow"}`}>
                  {s.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
