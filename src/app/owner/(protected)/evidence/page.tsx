"use client";

import { useEffect, useState, useCallback } from "react";
import { ConfidenceBadge, VerificationBadge } from "@/components/Badges";

type Card = {
  id: string; caseId: string; finding: string; source: string; evidence: string;
  confidence: "LOW" | "MEDIUM" | "HIGH"; state: string; createdAt: string;
};

const STATES = ["INTERNAL", "UNDER_REVIEW", "PUBLIC", "VERIFIED"];

export default function OwnerEvidencePage() {
  const [cards, setCards] = useState<Card[] | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/owner/evidence");
    const data = await res.json();
    setCards(data.cards);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function patchState(id: string, state: string) {
    await fetch(`/api/owner/evidence/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    });
    load();
  }

  async function createCard(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await fetch("/api/owner/evidence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caseId: form.get("caseId"),
        finding: form.get("finding"),
        source: form.get("source"),
        evidence: form.get("evidence"),
        confidence: form.get("confidence"),
        state: "INTERNAL",
      }),
    });
    (e.target as HTMLFormElement).reset();
    setShowForm(false);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-bone">Evidence</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="rounded-sm border border-violet/60 px-4 py-2 text-xs uppercase tracking-widest text-violet-glow hover:border-signal hover:text-signal"
        >
          {showForm ? "Close" : "New Finding"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={createCard} className="mt-6 grain-border space-y-4 rounded-sm bg-panel p-5">
          <input name="caseId" required placeholder="Case ID (e.g. NIGHTFALL-014)" className="input" />
          <textarea name="finding" required rows={2} placeholder="Finding" className="input" />
          <input name="source" required placeholder="Source" className="input" />
          <textarea name="evidence" required rows={3} placeholder="Evidence detail" className="input" />
          <div className="flex gap-3">
            {["LOW", "MEDIUM", "HIGH"].map((lvl) => (
              <label key={lvl} className="flex items-center gap-2 text-xs uppercase tracking-widest text-mute">
                <input type="radio" name="confidence" value={lvl} required className="accent-violet" defaultChecked={lvl === "MEDIUM"} />
                {lvl}
              </label>
            ))}
          </div>
          <button type="submit" className="rounded-sm bg-violet px-5 py-2 text-xs font-semibold uppercase tracking-widest text-void hover:bg-violet-glow">
            Create (Internal)
          </button>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {cards === null && <p className="text-sm text-mute">Loading…</p>}
        {cards?.map((c) => (
          <div key={c.id} className="grain-border rounded-sm bg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-bone">{c.caseId} — {c.finding}</h2>
              <div className="flex gap-2">
                <VerificationBadge state={c.state as any} />
                <ConfidenceBadge level={c.confidence} />
              </div>
            </div>
            <p className="mt-2 text-xs text-mute">{c.evidence}</p>
            <p className="mt-1 text-[11px] text-mute/60">Source: {c.source}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-mute">Visibility:</span>
              {STATES.map((s) => (
                <button key={s} onClick={() => patchState(c.id, s)}
                  className={`rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-widest ${c.state === s ? "border-signal text-signal" : "border-hairline text-mute hover:border-violet/60 hover:text-violet-glow"}`}>
                  {s.replace("_", " ")}
                </button>
              ))}
            </div>
            {c.state !== "VERIFIED" && (
              <p className="mt-2 text-[10px] uppercase tracking-widest text-alert">
                Not yet public — only VERIFIED findings appear on the Evidence Board.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
