import { prisma } from "@/lib/db";
import Eyebrow from "@/components/Eyebrow";

export const dynamic = "force-dynamic";

export default async function UpdatesPage() {
  const updates = await prisma.update.findMany({
    where: { state: { in: ["PUBLIC", "VERIFIED"] } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <Eyebrow>News Feed</Eyebrow>
      <h1 className="mt-4 text-3xl font-bold text-bone">Latest Updates</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        Official communications from the investigation team.
      </p>

      {updates.length === 0 ? (
        <p className="mt-10 text-sm text-mute">No updates have been posted yet.</p>
      ) : (
        <div className="mt-10 space-y-6">
          {updates.map((u) => (
            <article key={u.id} className="grain-border rounded-sm bg-panel p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-bone">{u.headline}</h2>
                <span className="text-[11px] uppercase tracking-widest text-mute">
                  {new Date(u.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-mute">{u.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
