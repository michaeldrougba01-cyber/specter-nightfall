import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { leadSubmissionSchema } from "@/lib/validation";
import { checkRateLimit, clientIpFrom } from "@/lib/rateLimit";
import { hashIp } from "@/lib/hash";

// Public route: anyone may submit a lead. No read access here — the
// owner-only listing lives at /api/owner/leads.
export async function POST(req: NextRequest) {
  const ip = clientIpFrom(req.headers);
  if (!checkRateLimit(`lead-submit:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  const json = await req.json().catch(() => null);
  if (!json) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const parsed = leadSubmissionSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;

  const lead = await prisma.lead.create({
    data: {
      title: data.title,
      description: data.description,
      sourceUrl: data.sourceUrl || null,
      category: data.category,
      confidence: data.confidence,
      anonymous: data.anonymous,
      contactInfo: data.anonymous ? null : data.contactInfo || null,
      ipHash: hashIp(ip),
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
}
