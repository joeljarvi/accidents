import type { Metadata, Viewport } from "next";
import { areal, arealMono, arealSemiMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Accidents",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f1f0ec" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${areal.variable} ${arealSemiMono.variable} ${arealMono.variable}`}>
      <body className="min-h-dvh font-sans type-body">{children}</body>
    </html>
  );
}
