import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { hypothesisUpdateSchema } from "@/lib/validation";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  await requireOwner();
  const json = await req.json().catch(() => null);
  const parsed = hypothesisUpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }
  const hypothesis = await prisma.hypothesis.update({
    where: { id: params.id },
    data: parsed.data,
  });
  return NextResponse.json({ hypothesis });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await requireOwner();
  await prisma.hypothesis.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
