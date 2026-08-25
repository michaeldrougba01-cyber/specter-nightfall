import { prisma } from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function OwnerDashboard() {
  const [newLeads, underReview, hypCount, unpublishedHyp, verifiedEvidence, internalEvidence] =
    await Promise.all([
      prisma.lead.count({ where: { status: "NEW" } }),
      prisma.lead.count({ where: { status: "UNDER_REVIEW" } }),
      prisma.hypothesis.count(),
      prisma.hypothesis.count({ where: { state: { in: ["UNDER_REVIEW", "INTERNAL"] } } }),
      prisma.evidenceCard.count({ where: { state: "VERIFIED" } }),
      prisma.evidenceCard.count({ where: { state: { not: "VERIFIED" } } }),
    ]);

  const stats = [
    { label: "New Leads", value: newLeads, href: "/owner/leads", tone: "text-violet-glow" },
    { label: "Leads In Review", value: underReview, href: "/owner/leads", tone: "text-bone" },
    { label: "Hypotheses (unpublished)", value: unpublishedHyp, href: "/owner/hypotheses", tone: "text-bone" },
    { label: "Hypotheses (total)", value: hypCount, href: "/owner/hypotheses", tone: "text-mute" },
    { label: "Evidence Verified", value: verifiedEvidence, href: "/owner/evidence", tone: "text-signal" },
    { label: "Evidence Awaiting Verification", value: internalEvidence, href: "/owner/evidence", tone: "text-bone" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-bone">Investigation Overview</h1>
      <p className="mt-2 text-sm text-mute">
        Only records explicitly marked <span className="text-signal">VERIFIED</span> (or
        published as PUBLIC) are ever visible on the public site.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="grain-border rounded-sm bg-panel p-5 transition hover:border-violet/60"
          >
            <p className={`text-3xl font-bold ${s.tone}`}>{s.value}</p>
            <p className="mt-1 text-xs uppercase tracking-widest text-mute">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 grain-border rounded-sm bg-panel p-6 text-sm leading-relaxed text-mute">
        <p className="text-xs uppercase tracking-widest text-violet-glow">Reminder</p>
        <p className="mt-2">
          A hypothesis reaching SUPPORTED status is still not the same as naming an
          individual. Findings that identify a real person require corroborated evidence
          and should be marked VERIFIED only when the source and evidence fields can
          withstand scrutiny — otherwise, leave it UNVERIFIED and internal.
        </p>
      </div>
    </div>
  );
}
