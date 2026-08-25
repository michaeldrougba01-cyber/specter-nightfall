import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { updateSchema } from "@/lib/validation";

export async function GET() {
  await requireOwner();
  const updates = await prisma.update.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ updates });
}

export async function POST(req: NextRequest) {
  await requireOwner();
  const json = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }
  const update = await prisma.update.create({ data: parsed.data });
  return NextResponse.json({ update }, { status: 201 });
}
