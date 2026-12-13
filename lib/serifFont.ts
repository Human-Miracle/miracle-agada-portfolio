import { Instrument_Serif } from "next/font/google";

/** Instrument Serif italic: the hero caption, headline and Selected Works. */
export const instrumentSerif = Instrument_Serif({
  variable: "--font-hh-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});

/** Instrument Serif upright: the bracketed text in the hero's lists. */
export const instrumentSerifRoman = Instrument_Serif({
  variable: "--font-hh-serif-roman",
  subsets: ["latin"],
  weight: "400",
  style: "normal",
  preload: false,
});
