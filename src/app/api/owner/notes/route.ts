import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { noteSchema } from "@/lib/validation";

// Internal investigator notes. Attachable to a lead, hypothesis, or
// evidence card. Never exposed on any public route or query.
export async function POST(req: NextRequest) {
  const session = await requireOwner();
  const json = await req.json().catch(() => null);
  const parsed = noteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }
  const ownerId = (session.user as any).ownerId as string;
  const note = await prisma.note.create({
    data: { ...parsed.data, ownerId },
  });
  return NextResponse.json({ note }, { status: 201 });
}
