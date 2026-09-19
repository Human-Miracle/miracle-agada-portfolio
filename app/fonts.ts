import { Geist, Geist_Mono, Crimson_Pro } from "next/font/google";
import localFont from "next/font/local";

export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const crimsonPro = Crimson_Pro({
  variable: "--font-crimson-pro",
  subsets: ["latin"],
});

export const crimsonProItalic = Crimson_Pro({
  variable: "--font-crimson-pro-italic",
  subsets: ["latin"],
  style: "italic",
  weight: "400",
});

// Pastiche Grotesque carries the headings. Like Tiempos below it is a
// licensed face, so it ships with the site rather than coming from a CDN.
// The family has no italic, so `font-style: italic` on a heading would be
// synthesised by the browser — see globals.css.
export const pasticheGrotesque = localFont({
  variable: "--font-pastiche-grotesque",
  src: [
    { path: "../public/fonts/PasticheGrotesque-Regular.otf", weight: "400", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-Medium.otf", weight: "500", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-SemiBold.otf", weight: "600", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-Bold.otf", weight: "700", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-Black.otf", weight: "900", style: "normal" },
  ],
});

// Tiempos Text is a licensed face, so it ships with the site rather than
// coming from a font CDN.
export const tiemposText = localFont({
  variable: "--font-tiempos-text",
  src: [
    { path: "../public/fonts/TiemposText-Regular.otf", weight: "400", style: "normal" },
    { path: "../public/fonts/TiemposText-Italic.otf", weight: "400", style: "italic" },
  ],
});
