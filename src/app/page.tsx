import Link from "next/link";
import { prisma } from "@/lib/db";
import Eyebrow from "@/components/Eyebrow";
import GlitchHeading from "@/components/GlitchHeading";
import InvestigationGraph from "@/components/InvestigationGraph";
import { ConfidenceBadge, VerificationBadge } from "@/components/Badges";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [latestUpdate, recentEvidence, caseCount, verifiedCount] = await Promise.all([
    prisma.update.findFirst({
      where: { state: { in: ["PUBLIC", "VERIFIED"] } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.evidenceCard.findMany({
      where: { state: "VERIFIED" },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.evidenceCard.count(),
    prisma.evidenceCard.count({ where: { state: "VERIFIED" } }),
  ]);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-hairline/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2 md:items-center md:py-28">
          <div>
            <Eyebrow>Case File // Project Nightfall</Eyebrow>
            <GlitchHeading
              as="h1"
              text="SPECTER"
              className="mt-5 text-6xl font-extrabold tracking-tight text-bone md:text-7xl"
            />
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-mute">
              A public intake and evidence-review platform for an active digital
              investigation. Anyone can submit a lead or a hypothesis. Nothing
              reaches the public record until an investigator verifies it.
            </p>

            <div className="mt-6 flex items-center gap-3 text-xs">
              <span className="flex items-center gap-2 rounded-sm border border-signal/50 px-3 py-1.5 uppercase tracking-widest text-signal">
                <span className="h-1.5 w-1.5 animate-pulseGlow rounded-full bg-signal" />
                Status: Active Investigation
              </span>
              <span className="text-mute/70">
                {verifiedCount} verified / {caseCount} total findings on file
              </span>
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/submit"
                className="rounded-sm bg-violet px-6 py-3 text-xs font-semibold uppercase tracking-widest text-void transition hover:bg-violet-glow"
              >
                Submit a Lead
              </Link>
              <Link
                href="/evidence"
                className="rounded-sm border border-hairline px-6 py-3 text-xs font-semibold uppercase tracking-widest text-bone transition hover:border-signal hover:text-signal"
              >
                View Investigation
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-md animate-flicker">
            <InvestigationGraph />
          </div>
        </div>
      </section>

      {/* LATEST UPDATE */}
      <section className="border-b border-hairline/70 bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <Eyebrow>Latest Investigation Update</Eyebrow>
          {latestUpdate ? (
            <div className="mt-5 grain-border rounded-sm bg-panel p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-bone">{latestUpdate.headline}</h2>
                <span className="text-[11px] uppercase tracking-widest text-mute">
                  {new Date(latestUpdate.createdAt).toLocaleDateString(undefined, {
                    year: "numeric", month: "short", day: "numeric",
                  })}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-mute">{latestUpdate.body}</p>
            </div>
          ) : (
            <p className="mt-5 text-sm text-mute">No public updates have been posted yet.</p>
          )}
          <Link href="/updates" className="mt-4 inline-block text-xs uppercase tracking-widest text-violet-glow hover:text-signal">
            View all updates →
          </Link>
        </div>
      </section>

      {/* RECENT FINDINGS */}
      <section className="border-b border-hairline/70">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex items-center justify-between">
            <Eyebrow>Recent Verified Findings</Eyebrow>
            <Link href="/evidence" className="text-xs uppercase tracking-widest text-violet-glow hover:text-signal">
              Full Evidence Board →
            </Link>
          </div>

          {recentEvidence.length === 0 ? (
            <p className="mt-6 text-sm text-mute">
              No findings have been verified yet. Submitted leads are reviewed continuously —
              check back, or contribute one yourself.
            </p>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {recentEvidence.map((c) => (
                <div key={c.id} className="grain-border rounded-sm bg-panel p-5 transition hover:border-violet/60">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-mute">
                    <span>{c.caseId}</span>
                    <VerificationBadge state={c.state as any} />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-bone">{c.finding}</h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-mute">{c.evidence}</p>
                  <div className="mt-4">
                    <ConfidenceBadge level={c.confidence as any} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ETHICS STRIP */}
      <section className="bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <Eyebrow>Investigation Ethics</Eyebrow>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-mute">
            This platform is built around evidence-based OSINT practice. A hypothesis is
            never treated as an accusation. No individual is publicly named as a hacker,
            criminal, leaker, or threat actor on the strength of a submission alone — every
            public claim carries a source, its supporting evidence, a confidence level, and
            a verification status, and anything short of confirmed stays labeled
            <span className="text-signal"> unverified</span>.
          </p>
        </div>
      </section>
    </div>
  );
}
