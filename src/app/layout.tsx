import type { Metadata, Viewport } from "next";
import { site } from "@/lib/content";
import { palette } from "@/lib/palette";
import { isPublic, siteUrl } from "@/lib/site-url";
import { fontVariables } from "./fonts";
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

export const viewport: Viewport = {
  themeColor: palette.pivo,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
