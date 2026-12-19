import { DM_Sans, Fraunces, Noto_Sans_Bengali, Noto_Sans_JP, Noto_Sans_SC } from "next/font/google";

export const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Per-script fonts: only fetched by the browser when glyphs of that script appear (unicode-range).
export const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto-bn",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

export const notoSC = Noto_Sans_SC({
  variable: "--font-noto-sc",
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

export const notoJP = Noto_Sans_JP({
  variable: "--font-noto-jp",
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

export const fontVariables = [
  fraunces.variable,
  dmSans.variable,
  notoBengali.variable,
  notoSC.variable,
  notoJP.variable,
].join(" ");
