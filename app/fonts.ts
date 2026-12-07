import localFont from "next/font/local";

export const areal = localFont({
  variable: "--font-areal",
  display: "swap",
  src: [
    { path: "../public/fonts/ABCAreal-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/ABCAreal-RegularItalic.woff2", weight: "400", style: "italic" },
    { path: "../public/fonts/ABCAreal-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/ABCAreal-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "../public/fonts/ABCAreal-Bold.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/ABCAreal-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
});

export const arealSemiMono = localFont({
  variable: "--font-areal-semimono",
  display: "swap",
  preload: false,
  src: [
    { path: "../public/fonts/ABCArealSemiMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/ABCArealSemiMono-RegularItalic.woff2", weight: "400", style: "italic" },
    { path: "../public/fonts/ABCArealSemiMono-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/ABCArealSemiMono-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "../public/fonts/ABCArealSemiMono-Bold.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/ABCArealSemiMono-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
});

export const arealMono = localFont({
  variable: "--font-areal-mono",
  display: "swap",
  preload: false,
  src: [
    { path: "../public/fonts/ABCArealMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/ABCArealMono-RegularItalic.woff2", weight: "400", style: "italic" },
    { path: "../public/fonts/ABCArealMono-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/ABCArealMono-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "../public/fonts/ABCArealMono-Bold.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/ABCArealMono-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
});
