import type { Metadata, Viewport } from "next";
import { mona } from "@/lib/fonts";
import "../globals.css";

// Root layout of the signed-in web app (/app). Czech only, never indexed,
// no analytics: it shows medical notes.
export const metadata: Metadata = {
  title: { default: "ANOTE", template: "%s · ANOTE" },
  robots: { index: false, follow: false, nocache: true },
  referrer: "same-origin",
};

export const viewport: Viewport = {
  themeColor: "#fbfcfc",
};

export default function AppRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={`${mona.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
