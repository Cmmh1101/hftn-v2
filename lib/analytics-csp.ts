// What Google documents for GA4 without advertising features:
// https://developers.google.com/tag-platform/security/guides/csp
const GOOGLE_ANALYTICS: Record<string, string> = {
  "script-src": "https://www.googletagmanager.com",
  "img-src": "https://www.googletagmanager.com https://*.google-analytics.com",
  "connect-src": "https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com",
};

/** Adds the Google Analytics hosts to an existing Content-Security-Policy. */
export function allowGoogleAnalytics(csp: string): string {
  return csp
    .split("; ")
    .map((directive) => {
      const extra = GOOGLE_ANALYTICS[directive.split(" ")[0]];
      return extra ? `${directive.trimEnd()} ${extra}` : directive;
    })
    .join("; ");
}
