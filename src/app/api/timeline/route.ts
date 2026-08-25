import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const events = await prisma.timelineEvent.findMany({
    where: { state: { in: ["PUBLIC", "VERIFIED"] } },
    orderBy: { eventDate: "asc" },
  });
  return NextResponse.json({ events });
}
