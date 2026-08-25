import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { timelineEventSchema } from "@/lib/validation";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const json = await req.json().catch(() => null);
  const parsed = timelineEventSchema.partial().safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }
  const data: any = { ...parsed.data };
  if (data.eventDate) data.eventDate = new Date(data.eventDate);
  const event = await prisma.timelineEvent.update({ where: { id: id }, data });
  return NextResponse.json({ event });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  await prisma.timelineEvent.delete({ where: { id: id } });
  return NextResponse.json({ ok: true });
}
