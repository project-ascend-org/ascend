import type { NextRequest } from "next/server";
import { redirectFor } from "@/lib/auth/routes";
import { redirectKeepingSession, updateSession } from "@/lib/supabase/proxy";

// Keeps the session fresh and sends each user to the area their role allows.
// Pages check the role again on the server with requireRole().
export async function proxy(request: NextRequest) {
  const { response, role } = await updateSession(request);
  const target = redirectFor(request.nextUrl.pathname, role);

  return target
    ? redirectKeepingSession(response, new URL(target, request.url))
    : response;
}

export const config = {
  matcher: [
    // Everything except scheduled job routes, Next.js assets and images.
    "/((?!api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
