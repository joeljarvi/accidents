import type { Metadata, Viewport } from "next";
import { areal, arealMono, arealSemiMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Accidents",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

/** Runs before paint so the saved theme applies without a flash. Falls back to the system setting. */
const themeScript = `try{var t=localStorage.getItem("accidents:theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${areal.variable} ${arealSemiMono.variable} ${arealMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans type-body">{children}</body>
    </html>
  );
}
