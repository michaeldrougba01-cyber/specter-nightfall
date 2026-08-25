import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { hypothesisSubmissionSchema } from "@/lib/validation";

export async function GET() {
  await requireOwner();
  const hypotheses = await prisma.hypothesis.findMany({
    orderBy: { createdAt: "desc" },
    include: { notes: { orderBy: { createdAt: "desc" } } },
  });
  return NextResponse.json({ hypotheses });
}

// Owner-authored hypotheses land straight in INTERNAL — still requires an
// explicit publish action to reach the public site.
export async function POST(req: NextRequest) {
  await requireOwner();
  const json = await req.json().catch(() => null);
  const parsed = hypothesisSubmissionSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }
  const data = parsed.data;
  const hypothesis = await prisma.hypothesis.create({
    data: {
      title: data.title,
      description: data.description,
      supportingEvidence: data.supportingEvidence,
      counterEvidence: data.counterEvidence || null,
      confidence: data.confidence,
      submittedBy: data.submittedBy || "Investigation team",
      status: "UNVERIFIED",
      state: "INTERNAL",
    },
  });
  return NextResponse.json({ hypothesis }, { status: 201 });
}
