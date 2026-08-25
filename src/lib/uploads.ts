import { randomUUID } from "crypto";
import path from "path";
import fs from "fs/promises";

// -----------------------------------------------------------------------
// File upload restrictions. Applied server-side on every upload route —
// never trust a client-declared MIME type alone; extension and declared
// type must both be on the allowlist, and size is enforced before the
// buffer is ever written to disk.
// -----------------------------------------------------------------------

const ALLOWED_MIME_TO_EXT: Record<string, string[]> = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
  "text/plain": [".txt"],
};

const MAX_UPLOAD_BYTES = Number(process.env.MAX_UPLOAD_MB || 15) * 1024 * 1024;
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export class UploadRejected extends Error {}

export function assertValidUpload(file: { type: string; name: string; size: number }) {
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new UploadRejected(`File must be under ${MAX_UPLOAD_BYTES / (1024 * 1024)}MB.`);
  }
  const allowedExts = ALLOWED_MIME_TO_EXT[file.type];
  if (!allowedExts) {
    throw new UploadRejected("Unsupported file type.");
  }
  const ext = path.extname(file.name).toLowerCase();
  if (!allowedExts.includes(ext)) {
    throw new UploadRejected("File extension does not match its declared type.");
  }
}

/** Writes a validated file buffer to disk under a random name (never the
 * client-supplied filename) and returns storage metadata. */
export async function persistUpload(
  buffer: Buffer,
  originalName: string,
  mimeType: string
) {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(originalName).toLowerCase();
  const storedName = `${randomUUID()}${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, storedName), buffer);
  return { storedName, publicPath: `/uploads/${storedName}` };
}
