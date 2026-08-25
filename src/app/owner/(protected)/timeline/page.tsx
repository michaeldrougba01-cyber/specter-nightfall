"use client";

import { useEffect, useState, useCallback } from "react";
import { VerificationBadge } from "@/components/Badges";

type Event = {
  id: string; title: string; description: string; eventDate: string;
  category: string; state: string; createdAt: string;
};

const STATES = ["INTERNAL", "UNDER_REVIEW", "PUBLIC", "VERIFIED"];
const CATEGORIES = ["discovery", "transaction", "report", "update"];

export default function OwnerTimelinePage() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/owner/timeline");
    const data = await res.json();
    setEvents(data.events);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function patchState(id: string, state: string) {
    await fetch(`/api/owner/timeline/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    });
    load();
  }

  async function createEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await fetch("/api/owner/timeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        eventDate: form.get("eventDate"),
        category: form.get("category"),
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
        <h1 className="text-2xl font-bold text-bone">Timeline</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="rounded-sm border border-violet/60 px-4 py-2 text-xs uppercase tracking-widest text-violet-glow hover:border-signal hover:text-signal"
        >
          {showForm ? "Close" : "New Event"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={createEvent} className="mt-6 grain-border space-y-4 rounded-sm bg-panel p-5">
          <input name="title" required placeholder="Title" className="input" />
          <textarea name="description" required rows={2} placeholder="Description" className="input" />
          <input name="eventDate" type="date" required className="input" />
          <select name="category" required className="input" defaultValue="">
            <option value="" disabled>Category</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="rounded-sm bg-violet px-5 py-2 text-xs font-semibold uppercase tracking-widest text-void hover:bg-violet-glow">
            Create (Internal)
          </button>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {events === null && <p className="text-sm text-mute">Loading…</p>}
        {events?.map((ev) => (
          <div key={ev.id} className="grain-border rounded-sm bg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-bone">
                {new Date(ev.eventDate).toLocaleDateString()} — {ev.title}
              </h2>
              <VerificationBadge state={ev.state as any} />
            </div>
            <p className="mt-2 text-xs text-mute">{ev.description}</p>
            <p className="mt-1 text-[10px] uppercase tracking-widest text-mute/60">{ev.category}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-mute">Visibility:</span>
              {STATES.map((s) => (
                <button key={s} onClick={() => patchState(ev.id, s)}
                  className={`rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-widest ${ev.state === s ? "border-signal text-signal" : "border-hairline text-mute hover:border-violet/60 hover:text-violet-glow"}`}>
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
