import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Accidents",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f1f0ec" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh text-[13px] leading-tight">{children}</body>
    </html>
  );
}
