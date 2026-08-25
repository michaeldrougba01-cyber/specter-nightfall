import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { updateSchema } from "@/lib/validation";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  await requireOwner();
  const json = await req.json().catch(() => null);
  const parsed = updateSchema.partial().safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }
  const update = await prisma.update.update({ where: { id: params.id }, data: parsed.data });
  return NextResponse.json({ update });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await requireOwner();
  await prisma.update.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
