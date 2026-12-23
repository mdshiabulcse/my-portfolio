import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

function originPattern(value: string | undefined) {
  if (!value) return [];
  try {
    const url = new URL(value);
    return [
      {
        protocol: url.protocol.replace(":", "") as "http" | "https",
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
      },
    ];
  } catch {
    return [];
  }
}

const apiOrigin = process.env.API_URL ?? "http://127.0.0.1:8000/api/v1";
const assetOrigin = process.env.NEXT_PUBLIC_ASSET_ORIGIN;

const isDev = process.env.NODE_ENV !== "production";
const imgSources = ["'self'", "data:", "blob:", apiOrigin && new URL(apiOrigin).origin, assetOrigin]
  .filter(Boolean)
  .join(" ");

const GTM = "https://www.googletagmanager.com";
const GA = "https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com";
const FB = "https://www.facebook.com https://connect.facebook.net";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${GTM} https://connect.facebook.net`,
  "style-src 'self' 'unsafe-inline'",
  `img-src ${imgSources} https://www.google-analytics.com ${GTM} https://www.facebook.com`,
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""} ${GA} ${GTM} ${FB}`,
  `frame-src ${GTM}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    // Compile PostCSS/Tailwind in worker threads instead of child processes that talk over local sockets.
    // Some build hosts (e.g. Hostinger's builder) sandbox local connections, which fails with
    // "failed to pipe response / sandbox or firewall blocks connections" while processing globals.css.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  poweredByHeader: false,
  compress: true,
  images: {
    remotePatterns: [
      ...originPattern(apiOrigin),
      ...originPattern(assetOrigin),
      { protocol: "http", hostname: "127.0.0.1", port: "8000" },
      { protocol: "http", hostname: "localhost", port: "8000" },
    ],
    // Local backends resolve to private IPs; real deployments use public hosts.
    dangerouslyAllowLocalIP: isDev || process.env.ALLOW_LOCAL_IMAGES === "1",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: csp },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
