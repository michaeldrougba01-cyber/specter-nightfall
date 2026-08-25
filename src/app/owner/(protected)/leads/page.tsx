"use client";

import { useEffect, useState, useCallback } from "react";
import { ConfidenceBadge } from "@/components/Badges";

type Lead = {
  id: string; title: string; description: string; sourceUrl: string | null;
  category: string; confidence: "LOW" | "MEDIUM" | "HIGH"; anonymous: boolean;
  contactInfo: string | null; status: string; createdAt: string;
  notes: { id: string; body: string; createdAt: string }[];
};

const STATUSES = ["NEW", "UNDER_REVIEW", "INVESTIGATED", "REJECTED", "SPAM"];

export default function OwnerLeadsPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/owner/leads?${params.toString()}`);
    const data = await res.json();
    setLeads(data.leads);
  }, [q, statusFilter]);

  useEffect(() => { load(); }, [load]);

  async function setStatus(id: string, status: string) {
    await fetch(`/api/owner/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function addNote(id: string) {
    const body = noteDrafts[id]?.trim();
    if (!body) return;
    await fetch(`/api/owner/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body, leadId: id }),
    });
    setNoteDrafts((d) => ({ ...d, [id]: "" }));
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-bone">Leads</h1>
      <div className="mt-5 flex flex-wrap gap-3">
        <input
          value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search leads…" className="input max-w-xs"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input max-w-[180px]">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="mt-6 space-y-4">
        {leads === null && <p className="text-sm text-mute">Loading…</p>}
        {leads?.length === 0 && <p className="text-sm text-mute">No leads match.</p>}
        {leads?.map((l) => (
          <div key={l.id} className="grain-border rounded-sm bg-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-bone">{l.title}</h2>
                <p className="mt-1 text-[11px] uppercase tracking-widest text-mute">
                  {l.category} · {new Date(l.createdAt).toLocaleString()} ·{" "}
                  {l.anonymous ? "Anonymous" : `Contact: ${l.contactInfo || "—"}`}
                </p>
              </div>
              <ConfidenceBadge level={l.confidence} />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-mute">{l.description}</p>
            {l.sourceUrl && (
              <a href={l.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-violet-glow hover:text-signal">
                {l.sourceUrl}
              </a>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-mute">Status:</span>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(l.id, s)}
                  className={`rounded-sm border px-2.5 py-1 text-[10px] uppercase tracking-widest transition ${
                    l.status === s
                      ? "border-signal text-signal"
                      : "border-hairline text-mute hover:border-violet/60 hover:text-violet-glow"
                  }`}
                >
                  {s.replace("_", " ")}
                </button>
              ))}
            </div>

            <div className="mt-4 border-t border-hairline pt-3">
              <p className="text-[10px] uppercase tracking-widest text-mute">Internal notes</p>
              {l.notes.map((n) => (
                <p key={n.id} className="mt-1 text-xs text-mute/80">
                  <span className="text-mute/50">{new Date(n.createdAt).toLocaleDateString()}: </span>{n.body}
                </p>
              ))}
              <div className="mt-2 flex gap-2">
                <input
                  value={noteDrafts[l.id] || ""}
                  onChange={(e) => setNoteDrafts((d) => ({ ...d, [l.id]: e.target.value }))}
                  placeholder="Add internal note…" className="input"
                />
                <button
                  onClick={() => addNote(l.id)}
                  className="shrink-0 rounded-sm border border-hairline px-3 py-1 text-[10px] uppercase tracking-widest text-mute hover:border-violet/60 hover:text-violet-glow"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
