import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { evidenceCardSchema } from "@/lib/validation";

export async function GET() {
  await requireOwner();
  const cards = await prisma.evidenceCard.findMany({
    orderBy: { createdAt: "desc" },
    include: { files: true, notes: { orderBy: { createdAt: "desc" } } },
  });
  return NextResponse.json({ cards });
}

// Only an authenticated owner can create findings, and they default to
// INTERNAL — a card only reaches the public Evidence Board once its
// state is explicitly set to VERIFIED via PATCH.
export async function POST(req: NextRequest) {
  await requireOwner();
  const json = await req.json().catch(() => null);
  const parsed = evidenceCardSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const card = await prisma.evidenceCard.create({ data: parsed.data });
  return NextResponse.json({ card }, { status: 201 });
}
