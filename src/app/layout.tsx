import type { Metadata } from "next";
import { site } from "@/lib/content";
import { isPublic, siteUrl } from "@/lib/site-url";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs">
      <body className="bg-stone-950 text-stone-100 antialiased">
        {children}
      </body>
    </html>
  );
}
