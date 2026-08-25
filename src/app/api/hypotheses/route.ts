import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hypothesisSubmissionSchema } from "@/lib/validation";
import { checkRateLimit, clientIpFrom } from "@/lib/rateLimit";

// GET: public, returns only hypotheses the owner has published (state
// PUBLIC or VERIFIED). "Unverified" is a status a published hypothesis
// can still carry — it is not the same as being unpublished.
export async function GET() {
  const hypotheses = await prisma.hypothesis.findMany({
    where: { state: { in: ["PUBLIC", "VERIFIED"] } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ hypotheses });
}

// POST: public submission. Always lands as UNDER_REVIEW — never visible
// until an authenticated owner publishes it.
export async function POST(req: NextRequest) {
  const ip = clientIpFrom(req.headers);
  if (!checkRateLimit(`hyp-submit:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  if (!json) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const parsed = hypothesisSubmissionSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const hypothesis = await prisma.hypothesis.create({
    data: {
      title: data.title,
      description: data.description,
      supportingEvidence: data.supportingEvidence,
      counterEvidence: data.counterEvidence || null,
      confidence: data.confidence,
      submittedBy: data.submittedBy || null,
      status: "UNVERIFIED",
      state: "UNDER_REVIEW",
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, id: hypothesis.id }, { status: 201 });
}
