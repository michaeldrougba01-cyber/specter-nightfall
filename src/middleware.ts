import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// -----------------------------------------------------------------------
// This middleware is the primary gate on /owner/**. It runs before any
// owner page renders or any owner API route executes, so the dashboard
// is unreachable — not just unlinked — to anyone without a valid,
// signed session token. /owner/login is explicitly excluded so the
// sign-in page itself stays reachable.
// -----------------------------------------------------------------------

export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: { signIn: "/owner/login" },
  }
);

export const config = {
  matcher: ["/owner/((?!login).*)", "/api/owner/:path*"],
};
