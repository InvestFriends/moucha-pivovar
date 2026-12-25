import type { Metadata, Viewport } from "next";
import { site } from "@/lib/content";
import { isPublic, siteUrl } from "@/lib/site-url";
import { text, titulek, udaje } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: site.seo.title,
  description: site.seo.description,
  openGraph: {
    title: site.name,
    description: site.seo.shareDescription,
    type: "website",
    locale: "cs_CZ",
    siteName: site.name,
  },
  ...(isPublic ? { alternates: { canonical: "/" } } : { robots: { index: false, follow: false } }),
};

// Barva papíru (--color-papir), aby lišta prohlížeče na telefonu splynula se stránkou.
export const viewport: Viewport = {
  themeColor: "#f4f1ea",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" className={`${titulek.variable} ${text.variable} ${udaje.variable}`}>
      <body>{children}</body>
    </html>
  );
}
