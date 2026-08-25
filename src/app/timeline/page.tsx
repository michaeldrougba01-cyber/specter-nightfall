import { prisma } from "@/lib/db";
import Eyebrow from "@/components/Eyebrow";

export const dynamic = "force-dynamic";

const categoryLabel: Record<string, string> = {
  discovery: "Discovery",
  transaction: "Transaction",
  report: "Report",
  update: "Update",
};

export default async function TimelinePage() {
  const events = await prisma.timelineEvent.findMany({
    where: { state: { in: ["PUBLIC", "VERIFIED"] } },
    orderBy: { eventDate: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <Eyebrow>Case Chronology</Eyebrow>
      <h1 className="mt-4 text-3xl font-bold text-bone">Investigation Timeline</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        Key discoveries, transactions, reports, and updates in the order they occurred.
      </p>

      {events.length === 0 ? (
        <p className="mt-10 text-sm text-mute">No timeline events have been published yet.</p>
      ) : (
        <ol className="mt-10 space-y-0 border-l border-hairline pl-6">
          {events.map((e) => (
            <li key={e.id} className="relative pb-10 last:pb-0">
              <span className="absolute -left-[29px] top-1 h-3 w-3 rounded-full border-2 border-signal bg-void" />
              <p className="text-[11px] uppercase tracking-widest text-violet-glow">
                {new Date(e.eventDate).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                {"  ·  "}
                {categoryLabel[e.category] || e.category}
              </p>
              <h2 className="mt-1 text-base font-semibold text-bone">{e.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-mute">{e.description}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
