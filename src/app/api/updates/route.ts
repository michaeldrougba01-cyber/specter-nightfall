import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const updates = await prisma.update.findMany({
    where: { state: { in: ["PUBLIC", "VERIFIED"] } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ updates });
}
