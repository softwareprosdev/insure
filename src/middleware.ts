import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const isProd = process.env.NODE_ENV === "production";

/**
 * Runs on every request (see matcher below) for two reasons:
 *
 * 1. Nonce-based Content-Security-Policy. Next.js injects inline <script>
 *    tags to bootstrap hydration and stream RSC payloads, so a strict
 *    `script-src 'self'` (no 'unsafe-inline') breaks the app outright —
 *    forms silently degrade to native (unencrypted, unvalidated) browser
 *    submissions when React never hydrates. Generating a fresh nonce per
 *    request and putting it on both the request headers (`x-nonce`, which
 *    Next reads to nonce its own injected scripts) and the response's CSP
 *    header lets us keep 'unsafe-inline' out of script-src entirely.
 * 2. Optimistic auth gate for /portal and /admin — see below.
 */
export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const cspHeader = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    isProd ? "upgrade-insecure-requests" : "",
  ]
    .filter(Boolean)
    .join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  const { pathname } = request.nextUrl;
  const protectedPrefixes = ["/portal", "/admin"];
  if (protectedPrefixes.some((p) => pathname.startsWith(p))) {
    const sessionCookie = getSessionCookie(request, { cookiePrefix: "sgi" });
    if (!sessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      const redirectResponse = NextResponse.redirect(loginUrl);
      redirectResponse.headers.set("Content-Security-Policy", cspHeader);
      return redirectResponse;
    }
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", cspHeader);
  return response;
}

export const config = {
  matcher: [
    // Run on everything except static assets, which don't render HTML
    // and don't need a CSP nonce.
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
