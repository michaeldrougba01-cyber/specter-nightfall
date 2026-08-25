import crypto from "crypto";

// One-way hash for storing submitter IPs against leads for abuse/rate-limit
// review only — never store or display raw IPs.
export function hashIp(ip: string): string {
  const salt = process.env.NEXTAUTH_SECRET || "specter-fallback-salt";
  return crypto.createHash("sha256").update(ip + salt).digest("hex");
}
