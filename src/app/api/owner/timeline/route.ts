import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { timelineEventSchema } from "@/lib/validation";

export async function GET() {
  await requireOwner();
  const events = await prisma.timelineEvent.findMany({ orderBy: { eventDate: "desc" } });
  return NextResponse.json({ events });
}

export async function POST(req: NextRequest) {
  await requireOwner();
  const json = await req.json().catch(() => null);
  const parsed = timelineEventSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }
  const event = await prisma.timelineEvent.create({
    data: { ...parsed.data, eventDate: new Date(parsed.data.eventDate) },
  });
  return NextResponse.json({ event }, { status: 201 });
}
