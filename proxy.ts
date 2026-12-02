import { NextResponse, type NextRequest } from "next/server";
import { rateLimitPublicRequest } from "@/lib/security/rate-limit";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (request.method === "GET") {
    const path = request.nextUrl.pathname;
    const scope =
      path === "/craftspeople"
        ? "directory"
        : /^\/craftspeople\/craftsman\/[^/]+$/.test(path)
          ? "profile"
          : null;

    if (scope) {
      const rateLimit = await rateLimitPublicRequest(scope, request.headers);
      if (!rateLimit.allowed) {
        return new NextResponse("Too many requests. Please try again later.", {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        });
      }
    }
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - common static image/asset extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
