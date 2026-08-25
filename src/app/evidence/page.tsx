import { prisma } from "@/lib/db";
import Eyebrow from "@/components/Eyebrow";
import { ConfidenceBadge, VerificationBadge } from "@/components/Badges";

export const dynamic = "force-dynamic";

export default async function EvidencePage() {
  const cards = await prisma.evidenceCard.findMany({
    where: { state: "VERIFIED" },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <Eyebrow>Verified Findings</Eyebrow>
      <h1 className="mt-4 text-3xl font-bold text-bone">Evidence Board</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        Every card here has been independently verified by the investigation team. Leads
        and hypotheses that haven't cleared review do not appear on this board.
      </p>

      {cards.length === 0 ? (
        <p className="mt-10 text-sm text-mute">
          No findings have cleared verification yet. Check back as the investigation
          progresses.
        </p>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <div key={c.id} className="grain-border flex flex-col rounded-sm bg-panel p-5 transition hover:border-signal/50">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-mute">
                <span className="text-violet-glow">{c.caseId}</span>
                <VerificationBadge state={c.state as any} />
              </div>
              <h2 className="mt-3 text-sm font-semibold leading-snug text-bone">{c.finding}</h2>
              <p className="mt-3 flex-1 text-xs leading-relaxed text-mute">{c.evidence}</p>
              <div className="mt-4 space-y-2 border-t border-hairline pt-3 text-[11px] text-mute/80">
                <p><span className="text-mute/50">Source: </span>{c.source}</p>
                <p><span className="text-mute/50">Filed: </span>{new Date(c.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="mt-3">
                <ConfidenceBadge level={c.confidence as any} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
