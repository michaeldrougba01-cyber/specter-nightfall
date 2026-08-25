import { type NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/rateLimit";

// -----------------------------------------------------------------------
// Owner authentication. Credentials are validated server-side against a
// bcrypt hash stored in the database (seeded from env vars — never
// hardcoded, never shipped to the client). Sessions are JWT-backed and
// signed with NEXTAUTH_SECRET; NextAuth handles secure, httpOnly,
// SameSite cookies and CSRF token issuance/verification on the
// credentials callback automatically.
// -----------------------------------------------------------------------

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // 8-hour sessions
  pages: { signIn: "/owner/login" },
  providers: [
    CredentialsProvider({
      name: "Owner credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        // Rate limit login attempts per-IP to blunt credential stuffing.
        const ip =
          (req?.headers?.["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
          "unknown";
        const allowed = checkRateLimit(`login:${ip}`, 5, 60_000);
        if (!allowed) {
          throw new Error("Too many attempts. Try again in a minute.");
        }

        const owner = await prisma.owner.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
        });
        if (!owner) return null;

        const valid = await bcrypt.compare(credentials.password, owner.passwordHash);
        if (!valid) return null;

        return { id: owner.id, email: owner.email, name: "Investigator" };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.ownerId = (user as any).id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).ownerId = token.ownerId;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

/** Server-only helper: returns the session, or null if unauthenticated. */
export async function getOwnerSession() {
  return getServerSession(authOptions);
}

/** Server-only guard for API routes. Throws a 401-shaped error object. */
export async function requireOwner() {
  const session = await getOwnerSession();
  if (!session?.user) {
    const err = new Error("Unauthorized") as Error & { status: number };
    err.status = 401;
    throw err;
  }
  return session;
}
