"use client";

import Script from "next/script";
import { useEffect } from "react";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

// Countries whose law asks for consent before analytics cookies (EEA, UK,
// Switzerland). There is no consent banner, so visitors there get no cookies.
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT",
  "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "GB", "CH",
];

/**
 * Loads the Google tag on public pages. Page views after the first one are
 * counted by GA4's Enhanced measurement ("page changes based on browser history
 * events", on by default), so nothing is sent by hand here: doing both would
 * count every page twice.
 */
export function GoogleAnalytics() {
  // The tag outlives this layout, so switch it off when someone moves on to the admin.
  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    const flags = window as unknown as Record<string, boolean>;
    const key = `ga-disable-${GA_MEASUREMENT_ID}`;
    flags[key] = isTestHost(window.location.hostname);
    return () => {
      flags[key] = true;
    };
  }, []);

  if (!GA_MEASUREMENT_ID) return null;
  const id = JSON.stringify(GA_MEASUREMENT_ID);

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
window.gtag = function(){ window.dataLayer.push(arguments); };
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: ${JSON.stringify(CONSENT_REGIONS)} });
gtag('js', new Date());
gtag('config', ${id}, { allow_google_signals: false, allow_ad_personalization_signals: false });`}
      </Script>
      <Script
        id="ga-tag"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
      />
    </>
  );
}

/** Local development and Netlify previews ("deploy-preview-7--site.netlify.app") must not count as visits. */
function isTestHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname.includes("--");
}
