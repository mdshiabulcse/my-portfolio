"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useConsent } from "./ConsentProvider";
import { GOOGLE_TAG_RE, PIXEL_RE } from "@/lib/tracking";

type Win = Window & { gtag?: (...args: unknown[]) => void; fbq?: (...args: unknown[]) => void };

const GRANTED = { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" };
const DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" };

/** Ids are validated again here; JSON.stringify keeps them inert string literals inside the inline script. */
function googleInit(id: string, requireConsent: boolean, granted: boolean): string {
  const lit = JSON.stringify(id);
  const consent = requireConsent
    ? `gtag('consent','default',${JSON.stringify({ ...DENIED, wait_for_update: 500 })});` +
      (granted ? `gtag('consent','update',${JSON.stringify(GRANTED)});` : "")
    : "";
  const head = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;${consent}`;
  if (id.startsWith("GTM-")) {
    return `${head}dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`;
  }
  return `${head}gtag('js',new Date());gtag('config',${lit});`;
}

function pixelInit(id: string): string {
  return (
    "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};" +
    "if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;" +
    "s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');" +
    `fbq('init',${JSON.stringify(id)});fbq('track','PageView');`
  );
}

export function TrackingScripts() {
  const consent = useConsent();
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  const granted = consent?.choice === "granted";
  const requireConsent = consent?.config.requireConsent ?? true;
  const active = !!consent && consent.configured && (!requireConsent || granted);

  // Consent changes after the scripts are loaded (accept again / decline from the footer link).
  useEffect(() => {
    if (!consent?.ready || !requireConsent) return;
    const w = window as Win;
    w.gtag?.("consent", "update", granted ? GRANTED : DENIED);
    w.fbq?.("consent", granted ? "grant" : "revoke");
  }, [consent?.ready, requireConsent, granted]);

  // Meta Pixel: PageView on client-side navigations (the first one is fired by the init snippet).
  useEffect(() => {
    if (lastPath.current === null) {
      lastPath.current = pathname;
      return;
    }
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (active) (window as Win).fbq?.("track", "PageView");
  }, [pathname, active]);

  if (!consent || !consent.allowed) return null;
  const { googleTagId, facebookPixelId } = consent.config;
  const google = googleTagId && GOOGLE_TAG_RE.test(googleTagId) ? googleTagId : null;
  const pixel = facebookPixelId && PIXEL_RE.test(facebookPixelId) ? facebookPixelId : null;

  return (
    <>
      {google && (
        <>
          <Script id="google-tag-init" strategy="afterInteractive">
            {googleInit(google, requireConsent, granted)}
          </Script>
          <Script
            id="google-tag-src"
            strategy="afterInteractive"
            src={
              google.startsWith("GTM-")
                ? `https://www.googletagmanager.com/gtm.js?id=${google}`
                : `https://www.googletagmanager.com/gtag/js?id=${google}`
            }
          />
          {google.startsWith("GTM-") && !requireConsent && (
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${google}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
                title="Google Tag Manager"
              />
            </noscript>
          )}
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {pixelInit(pixel)}
        </Script>
      )}
    </>
  );
}
