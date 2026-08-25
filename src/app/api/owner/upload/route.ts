import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { assertValidUpload, persistUpload, UploadRejected } from "@/lib/uploads";

// Owner-only evidence/file upload. Validates MIME + extension + size
// server-side before anything touches disk, and stores files under a
// randomly generated name rather than the client-supplied filename.
export async function POST(req: NextRequest) {
  await requireOwner();

  const form = await req.formData();
  const file = form.get("file") as File | null;
  const leadId = form.get("leadId") as string | null;
  const evidenceId = form.get("evidenceId") as string | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  try {
    assertValidUpload({ type: file.type, name: file.name, size: file.size });
  } catch (e) {
    if (e instanceof UploadRejected) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    throw e;
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { storedName } = await persistUpload(buffer, file.name, file.type);

  const asset = await prisma.fileAsset.create({
    data: {
      filename: file.name,
      storedName,
      mimeType: file.type,
      sizeBytes: file.size,
      leadId: leadId || undefined,
      evidenceId: evidenceId || undefined,
    },
  });

  return NextResponse.json({ asset }, { status: 201 });
}
