/**
 * "Signed in" hint for the public site (no path-alias or relative imports, so
 * tests can load this file directly).
 *
 * The web session lives in the httpOnly `anote_session` cookie, which page
 * scripts cannot read, and the marketing pages are prerendered, so the server
 * cannot tailor them per visitor. Next to the session the web therefore keeps
 * a readable `anote_signed_in=1` cookie. It carries no identity, only "show the
 * signed-in buttons": an inline script in <head> turns it into
 * `<html data-auth="in">` before the first paint, and CSS shows either the
 * `.signed-out-only` or the `.signed-in-only` variant of a button (both are in
 * the HTML). The real check stays on the server: /app still verifies the
 * session, so a stale hint only means "Můj přehled" leads to the sign-in page.
 *
 * Who writes it: /api/auth/login (set), /api/auth/logout (clear) and the proxy,
 * which keeps it in line with the session cookie on every page request.
 */

export const SIGNED_IN_HINT_COOKIE = "anote_signed_in";

/** Set-Cookie value that turns the hint on for `maxAgeSeconds`. */
export function signedInHintCookie(maxAgeSeconds: number, secure: boolean): string {
  const maxAge = Math.max(0, Math.floor(maxAgeSeconds));
  return `${SIGNED_IN_HINT_COOKIE}=1; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/** Set-Cookie value that removes the hint. */
export function clearSignedInHintCookie(secure: boolean): string {
  return `${SIGNED_IN_HINT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/** True when a Cookie header / document.cookie string carries the hint. */
export function hasSignedInHint(cookieHeader: string | null | undefined): boolean {
  return /(?:^|;\s*)anote_signed_in=1(?:;|$)/.test(cookieHeader ?? "");
}

/**
 * Runs in <head> before the body is parsed (plain ES5, no dependencies).
 * Re-checks when a page comes back from the back/forward cache or the tab
 * becomes visible again, so signing out in another tab flips the buttons too.
 * Keep the cookie name in sync with SIGNED_IN_HINT_COOKIE.
 */
export const SIGNED_IN_HINT_SCRIPT = `(function(){
var d=document.documentElement;
function s(){if(/(?:^|;\\s*)anote_signed_in=1(?:;|$)/.test(document.cookie)){d.setAttribute('data-auth','in')}else{d.removeAttribute('data-auth')}}
s();
window.addEventListener('pageshow',s);
document.addEventListener('visibilitychange',function(){if(!document.hidden)s()});
})();`;
