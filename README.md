# Hope For The Nations

Public site + admin dashboard for Hope For The Nations, built with Next.js, Supabase, Stripe, Resend, and a Google Sheets sync.

## Stack

- **Next.js 16** (App Router) + **Tailwind CSS v4** + **Storybook** for the component kit (`components/ui`)
- **Supabase**: Postgres, Auth (admin dashboard only), Storage
- **Stripe Checkout**: one-time, monthly, and School of Hope sponsorship donations
- **Resend**: contact form emails + donation receipts
- **Google Apps Script**: donations/contact syncs to a Google Sheet (`apps-script/hftn-sync.gs`)
- **Netlify**: deploy target (`netlify.toml`)

## Local setup

1. `npm install`
2. Copy `.env.local.example` to `.env.local` and fill in the values (see below for where each comes from).
3. Set up Supabase — see [supabase/README.md](supabase/README.md).
4. `npm run dev` — public site at [localhost:3010](http://localhost:3010) (or whatever port is free), admin at `/admin/login`.
5. `npm run storybook` — component kit at [localhost:6006](http://localhost:6006).

## Where each credential comes from

| Env var | Where to get it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys (use the test key while developing) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe → Developers → API keys, the `pk_` key from the same mode as the secret key. Turns on the checkout embedded in /donate; without it donors go to Stripe's hosted page. |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site, e.g. `https://example.org` (no trailing slash). Used for Stripe return links and invite emails. |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Developers → Webhooks → your endpoint's signing secret (or `stripe listen` output locally) |
| `RESEND_API_KEY` | Resend → API Keys |
| `GOOGLE_SHEETS_WEBHOOK_URL`, `GOOGLE_SHEETS_SHARED_SECRET` | Set up per `apps-script/hftn-sync.gs`'s header comment |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `GA4_API_SECRET`, `GA4_PROPERTY_ID`, `GA4_CLIENT_EMAIL`, `GA4_PRIVATE_KEY` | See [Google Analytics](#google-analytics) |

## Google Analytics

The public pages send visits to GA4, and `/admin/analytics` reads the reports back. In [Google Analytics](https://analytics.google.com) → Admin:

1. **Data streams → your web stream**: copy the measurement ID (`G-…`) to `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Leave Enhanced measurement on; it counts every page after the first.
2. **Same stream → Measurement Protocol API secrets → Create**: copy the value to `GA4_API_SECRET`. The Stripe webhook uses it to report completed gifts.
3. **Property details**: copy the property ID (digits only) to `GA4_PROPERTY_ID`.
4. In [Google Cloud](https://console.cloud.google.com), pick or create a project, enable the **Google Analytics Data API**, create a **service account** (no roles needed) and add a JSON key. From that file copy `client_email` to `GA4_CLIENT_EMAIL` and `private_key` to `GA4_PRIVATE_KEY`.
5. Back in Analytics, **Property access management → +**: add the service account's email as a **Viewer**.

Set all five on Netlify and redeploy (`NEXT_PUBLIC_` values are baked in at build time). Localhost, Netlify previews, the admin and Stripe test payments are never counted.

## Testing the money paths locally

```bash
stripe listen --forward-to localhost:3010/api/webhooks/stripe
```

Use a [Stripe test card](https://docs.stripe.com/testing) on `/donate` and confirm a row appears in the `donations` table.

## Deploying

Connect the repo to Netlify (uses `netlify.toml` + `@netlify/plugin-nextjs`), then set every variable from `.env.local` in Netlify's Site settings → Environment variables. Point the Stripe webhook endpoint at `https://<your-site>/api/webhooks/stripe` once deployed.
