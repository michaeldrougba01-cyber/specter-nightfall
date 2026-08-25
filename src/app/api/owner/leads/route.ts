import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";

// Protected by middleware (matcher: /api/owner/:path*) AND this explicit
// check — defense in depth in case middleware config ever drifts.
export async function GET(req: NextRequest) {
  await requireOwner();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");

  const leads = await prisma.lead.findMany({
    where: {
      ...(status ? { status: status as any } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
              { category: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { files: true, notes: { orderBy: { createdAt: "desc" } } },
  });

  return NextResponse.json({ leads });
}
