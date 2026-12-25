import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Web nenačítá nic z cizích adres: skripty, styly, písma i obrázky jsou jen vlastní.
// Next.js vkládá malé řádkové skripty pro oživení stránky, proto u skriptů zůstává 'unsafe-inline'.
// 'unsafe-eval' potřebuje jen vývojový server.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Jen pro doménu webu. Rozšíření na subdomény a zápis do seznamu prohlížečů (includeSubDomains,
  // preload) se špatně bere zpět a je na rozhodnutí vlastníka domény.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
