import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pivovar Moucha | Brání, Praha",
  description: "Řemeslný pivovar Moucha z pražského Braníku. Vaříme pivo s láskou k tradici a chuti.",
  openGraph: {
    title: "Pivovar Moucha",
    description: "Řemeslný pivovar z pražského Braníku",
    type: "website",
  },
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
