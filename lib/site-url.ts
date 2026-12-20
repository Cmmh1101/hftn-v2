const LOCAL_HOST = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?/i;

function clean(url: string | undefined | null): string | null {
  const trimmed = url?.trim().replace(/\/+$/, "");
  return trimmed ? trimmed : null;
}

function isLocal(url: string): boolean {
  return LOCAL_HOST.test(url);
}

/**
 * The public address of the site, used for links that leave the site and come
 * back (Stripe checkout, invite emails).
 *
 * Order: the address the visitor is actually on (when we have the request),
 * then NEXT_PUBLIC_SITE_URL, then the address Netlify gives the deploy. A
 * localhost value is only used when nothing better is available, so a missing
 * or leftover dev setting can't send real donors to localhost.
 */
export function getSiteUrl(requestUrl?: string): string {
  const candidates: (string | null)[] = [];
  if (requestUrl) {
    try {
      candidates.push(new URL(requestUrl).origin);
    } catch {
      // Ignore a malformed request URL and fall through to the env settings.
    }
  }
  candidates.push(
    clean(process.env.NEXT_PUBLIC_SITE_URL),
    // Netlify sets these on every deploy: URL is the main site address,
    // DEPLOY_PRIME_URL the address of this deploy (e.g. a PR preview).
    clean(process.env.URL),
    clean(process.env.DEPLOY_PRIME_URL),
  );

  const usable = candidates.filter((c): c is string => Boolean(c));
  return usable.find((c) => !isLocal(c)) ?? usable[0] ?? "http://localhost:3010";
}
