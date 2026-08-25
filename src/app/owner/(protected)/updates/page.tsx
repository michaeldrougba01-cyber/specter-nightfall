"use client";

import { useEffect, useState, useCallback } from "react";
import { VerificationBadge } from "@/components/Badges";

type Update = { id: string; headline: string; body: string; state: string; createdAt: string };

const STATES = ["INTERNAL", "UNDER_REVIEW", "PUBLIC", "VERIFIED"];

export default function OwnerUpdatesPage() {
  const [updates, setUpdates] = useState<Update[] | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/owner/updates");
    const data = await res.json();
    setUpdates(data.updates);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function patchState(id: string, state: string) {
    await fetch(`/api/owner/updates/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    });
    load();
  }

  async function createUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await fetch("/api/owner/updates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        headline: form.get("headline"),
        body: form.get("body"),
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
        <h1 className="text-2xl font-bold text-bone">Updates</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="rounded-sm border border-violet/60 px-4 py-2 text-xs uppercase tracking-widest text-violet-glow hover:border-signal hover:text-signal"
        >
          {showForm ? "Close" : "New Update"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={createUpdate} className="mt-6 grain-border space-y-4 rounded-sm bg-panel p-5">
          <input name="headline" required placeholder="Headline" className="input" />
          <textarea name="body" required rows={4} placeholder="Body" className="input" />
          <button type="submit" className="rounded-sm bg-violet px-5 py-2 text-xs font-semibold uppercase tracking-widest text-void hover:bg-violet-glow">
            Create (Internal)
          </button>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {updates === null && <p className="text-sm text-mute">Loading…</p>}
        {updates?.map((u) => (
          <div key={u.id} className="grain-border rounded-sm bg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-bone">{u.headline}</h2>
              <VerificationBadge state={u.state as any} />
            </div>
            <p className="mt-2 text-xs text-mute">{u.body}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-mute">Visibility:</span>
              {STATES.map((s) => (
                <button key={s} onClick={() => patchState(u.id, s)}
                  className={`rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-widest ${u.state === s ? "border-signal text-signal" : "border-hairline text-mute hover:border-violet/60 hover:text-violet-glow"}`}>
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
