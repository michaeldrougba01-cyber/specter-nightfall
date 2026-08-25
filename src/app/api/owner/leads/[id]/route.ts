import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { leadUpdateSchema } from "@/lib/validation";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;

  const json = await req.json().catch(() => null);
  const parsed = leadUpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }

  const lead = await prisma.lead.update({
    where: { id: id },
    data: parsed.data,
  });

  return NextResponse.json({ lead });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  await prisma.lead.delete({ where: { id: id } });
  return NextResponse.json({ ok: true });
}
