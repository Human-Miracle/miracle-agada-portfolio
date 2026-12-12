import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Pastiche Grotesque carries the headings. It is a licensed face, so it
// ships with the site rather than coming from a CDN.
// The family has no italic, so `font-style: italic` on a heading would be
// synthesised by the browser — see globals.css.
export const pasticheGrotesque = localFont({
  variable: "--font-pastiche-grotesque",
  src: [
    { path: "../public/fonts/PasticheGrotesque-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-Bold.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/PasticheGrotesque-Black.woff2", weight: "900", style: "normal" },
  ],
});
