import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth-core";
import { SIGNED_IN_HINT_COOKIE, clearSignedInHintCookie, signedInHintCookie } from "@/lib/auth-hint";

const locales = ["cs", "en"];
const defaultLocale = "cs";

// EN slug → CS slug mapping for localized routes
const enSlugMap: Record<string, string> = {
  pricing: "cenik",
  "report-types": "typy-zprav",
  contact: "kontakt",
  terms: "podminky",
  privacy: "ochrana-soukromi",
  security: "bezpecnost",
};

function getLocale(request: NextRequest): string {
  const acceptLanguage = request.headers.get("accept-language") ?? "";
  // Simple matching: check if English is preferred
  if (acceptLanguage.startsWith("en")) return "en";
  return defaultLocale;
}

const CANONICAL_ORIGIN = "https://anote.cz";

// Hostnames that must 301 to the canonical domain, path and query preserved:
// the Azure default hostname, the retired anote-appka.cz domain, and www.
const LEGACY_HOSTS = new Set([
  "yellow-forest-086a45303.7.azurestaticapps.net",
  "anote-appka.cz",
  "www.anote-appka.cz",
  "www.anote.cz",
]);

// Azure Static Web Apps keeps prerendered pages in an edge cache keyed by path
// only, and serves cache hits without running this proxy. A page cached from
// anote.cz was therefore answered with 200 on anote-appka.cz instead of the 301
// below. Pages leave here without `s-maxage`, so the edge never stores them and
// every request (whatever its host) reaches this proxy; Next still serves the
// prerendered HTML from its own cache, so rendering cost does not change.
const PAGE_CACHE_CONTROL = "public, max-age=0, must-revalidate";

// The password-reset page (/zmena-hesla) is reached with a one-time token in
// the query string: never cache it anywhere and never send it on as a Referer.
// Mirrors the route headers in staticwebapp.config.json.
function isPasswordResetPath(pathname: string) {
  return pathname.split("/").includes("zmena-hesla");
}

function noEdgeCache(response: NextResponse, pathname: string) {
  if (isPasswordResetPath(pathname)) {
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
  } else {
    response.headers.set("Cache-Control", PAGE_CACHE_CONTROL);
  }
  return response;
}

/**
 * Keep the readable "signed in" hint (see lib/auth-hint.ts) in line with the
 * session cookie: set it for a valid session that lacks it (sessions from
 * before the hint existed), drop it when the session is missing, expired or
 * forged. Only the signature and expiry are checked here, no database: the
 * web app itself still verifies the user on every request.
 */
async function syncSignedInHint(request: NextRequest, response: NextResponse): Promise<NextResponse> {
  const hinted = request.cookies.get(SIGNED_IN_HINT_COOKIE)?.value === "1";
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token && !hinted) return response;

  let secondsLeft = 0;
  if (token) {
    try {
      const claims = await verifySessionToken(token, process.env.WEB_SESSION_SECRET ?? "");
      secondsLeft = (claims.exp ?? 0) - Math.floor(Date.now() / 1000);
    } catch {
      secondsLeft = 0;
    }
  }

  const secure = process.env.NODE_ENV === "production";
  if (secondsLeft > 0 && !hinted) {
    response.headers.append("Set-Cookie", signedInHintCookie(secondsLeft, secure));
  } else if (secondsLeft <= 0 && hinted) {
    response.headers.append("Set-Cookie", clearSignedInHintCookie(secure));
  } else {
    return response;
  }
  // A response that sets a cookie must never be stored by a shared cache.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function proxy(request: NextRequest) {
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "")
    .split(":")[0]
    .toLowerCase();
  if (LEGACY_HOSTS.has(host)) {
    const destination = new URL(
      request.nextUrl.pathname + request.nextUrl.search,
      CANONICAL_ORIGIN
    );
    return NextResponse.redirect(destination, { status: 301 });
  }

  const { pathname } = request.nextUrl;

  // Signed-in web app (Czech only, outside the locale tree): personal data,
  // so nothing may cache or index it.
  if (pathname === "/app" || pathname.startsWith("/app/")) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Referrer-Policy", "same-origin");
    return syncSignedInHint(request, response);
  }

  // Skip internal paths, API routes, static files, admin
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/images") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname.includes(".")
  ) {
    return;
  }

  // Check if pathname already has a locale
  const pathnameHasLocale = locales.some(
    (locale) =>
      pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // Map EN slugs to CS slugs (filesystem uses CS slugs)
  if (pathname.startsWith("/en/")) {
    const rest = pathname.slice(4); // remove "/en/"
    const segments = rest.split("/");
    const firstSegment = segments[0];
    if (firstSegment && enSlugMap[firstSegment]) {
      segments[0] = enSlugMap[firstSegment];
      request.nextUrl.pathname = `/en/${segments.join("/")}`;
      return syncSignedInHint(request, noEdgeCache(NextResponse.rewrite(request.nextUrl), pathname));
    }
  }

  if (pathnameHasLocale) return syncSignedInHint(request, noEdgeCache(NextResponse.next(), pathname));

  // No locale prefix → rewrite to default locale (cs)
  // so that / stays as / but internally resolves to /cs
  request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
  return syncSignedInHint(request, noEdgeCache(NextResponse.rewrite(request.nextUrl), pathname));
}

export const config = {
  // Runs on every path (incl. robots.txt, sitemap.xml, images) so legacy hosts
  // redirect everywhere; locale handling below still skips files and APIs.
  matcher: ["/((?!_next/static|_next/image).*)"],
};
