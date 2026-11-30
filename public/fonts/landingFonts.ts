import localFont from "next/font/local";

/**
 * Fonts for the public landing pages only. The landing doesn't use the
 * exercise fonts (TTKB, Verdana), so it doesn't load or preload them; Roboto
 * is preloaded because the header uses it above the fold. Same CSS variable
 * names as fonts.ts, so `.font-roboto` / `.font-oswald` keep working.
 */
export const roboto = localFont({
  src: [
    { path: "./roboto-400.woff2", weight: "400", style: "normal" },
    { path: "./roboto-500.woff2", weight: "500", style: "normal" },
    { path: "./roboto-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-roboto",
  display: "swap",
  preload: true,
});

export const oswald = localFont({
  src: [
    { path: "./oswald-400.woff2", weight: "400", style: "normal" },
    { path: "./oswald-500.woff2", weight: "500", style: "normal" },
    { path: "./oswald-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-oswald",
  display: "swap",
  preload: false,
});
