import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { allowGoogleAnalytics } from "./lib/analytics-csp";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const supabaseHostname = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const supabaseOrigin = supabaseHostname ? `https://${supabaseHostname}` : "";

// Stripe's embedded checkout on /donate (Stripe.js, Checkout and Link), per
// https://docs.stripe.com/security/guide#content-security-policy
const STRIPE = {
  script: "https://js.stripe.com https://*.js.stripe.com https://checkout.stripe.com",
  frame: "https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://checkout.stripe.com https://link.com https://*.link.com",
  connect: "https://api.stripe.com https://checkout.stripe.com https://link.com https://*.link.com",
  img: "https://*.stripe.com https://*.link.com",
};

// Applied in production only: local dev (Turbopack HMR, Fast Refresh) needs
// 'unsafe-eval' and websocket connections that would otherwise have to be
// carved out here, so it's simpler and safer to just not run a CSP in dev.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${STRIPE.script}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: ${supabaseOrigin} https://i.ytimg.com https://i.vimeocdn.com ${STRIPE.img}`,
  // Videos: files from the media library, or a YouTube player once a visitor presses play.
  `media-src 'self' ${supabaseOrigin}`,
  `frame-src https://www.youtube-nocookie.com https://player.vimeo.com ${STRIPE.frame}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseOrigin} ${STRIPE.connect}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: allowGoogleAnalytics(CSP) }] : []),
];

const nextConfig: NextConfig = {
  // Photos are shrunk in the browser before upload; this only needs to cover one
  // of them (and stay under Netlify's 6 MB request limit).
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  images: {
    remotePatterns: supabaseHostname
      ? [
          {
            protocol: "https",
            hostname: supabaseHostname,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
