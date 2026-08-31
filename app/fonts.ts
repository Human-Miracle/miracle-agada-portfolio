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

// Tiempos Text is a licensed face, so it ships with the site rather than
// coming from a font CDN.
export const tiemposText = localFont({
  variable: "--font-tiempos-text",
  src: [
    { path: "../public/fonts/TiemposText-Regular.otf", weight: "400", style: "normal" },
    { path: "../public/fonts/TiemposText-Italic.otf", weight: "400", style: "italic" },
  ],
});
