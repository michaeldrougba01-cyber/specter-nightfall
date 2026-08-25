import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Public: only ever returns VERIFIED evidence cards. This is the single
// authoritative rule that keeps unverified material off the public
// Evidence Board — enforced here in the query, not just in the UI.
export async function GET() {
  const cards = await prisma.evidenceCard.findMany({
    where: { state: "VERIFIED" },
    orderBy: { createdAt: "desc" },
    include: { files: { select: { filename: true, id: true } } },
  });
  return NextResponse.json({ cards });
}
