import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        readingFlow: {
          "0%, 100%": {
            transform: "translateX(0px) scale(1)",
          },
          "50%": {
            transform: "translateX(10px) scale(1.015)",
          },
        },
        focusPulse: {
          "0%, 100%": {
            boxShadow: "0 0 0 0 rgba(255,255,255,0.0)",
          },
          "50%": {
            boxShadow: "0 0 40px 6px rgba(255,255,255,0.15)",
          },
        },
        // SpeedGauge needle sweeps from 0 to its value on first paint
        // (--gauge-angle is set inline), without needing client JS.
        gaugeNeedle: {
          from: { transform: "rotate(-90deg)" },
          to: { transform: "rotate(var(--gauge-angle))" },
        },
        // Music player "now playing" bars.
        equalizer: {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" },
        },

        // Course-finished trophy (lessons/lesson/trophyCelebration.tsx).
        trophyPop: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "60%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        trophyFloat: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        sparkle: {
          "0%, 100%": { transform: "scale(0.4)", opacity: "0.2" },
          "50%": { transform: "scale(1)", opacity: "1" },
        },
        confettiFall: {
          "0%": { transform: "translateY(0) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "1" },
          "80%": { opacity: "1" },
          "100%": { transform: "translateY(560px) rotate(540deg)", opacity: "0" },
        },
      },
      animation: {
        "gauge-needle": "gaugeNeedle 1.2s cubic-bezier(0.22, 1, 0.36, 1) both",
        reading: "readingFlow 6s ease-in-out infinite",
        focus: "focusPulse 4s ease-in-out infinite",
        equalizer: "equalizer 0.9s ease-in-out infinite",
        "trophy-pop": "trophyPop 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        "trophy-float": "trophyFloat 3s ease-in-out infinite",
        sparkle: "sparkle 2.2s ease-in-out infinite",
        "confetti-fall": "confettiFall 3.6s linear infinite",
        "spin-slow": "spin 24s linear infinite",
      },
      colors: {
        // "brand-primary-200": "#052921",
        // "brand-primary-150": "#06352c",
        // "brand-primary-100": "#055042",
        // "brand-primary-50": "#0a715c",

        // "brand-secondary-300": "#FD8029",
        // "brand-secondary-200": "#715540",
        // "brand-secondary-150": "#c08d5a",
        // "brand-secondary-100": "#e8cdb0",
        // "brand-secondary-50": "#f2e1c9",

        // "brand-tertiary-100": "#ade0de",
        // "brand-tertiary-50": "#ACDFDD",
        // "brand-tertiary-10": "#e1eaf4",

        "brand-primary-200": "#0B2545",
        "brand-primary-150": "#13315C",
        "brand-primary-100": "#1D4E89",
        "brand-primary-50": "#3E7CB1",

        "brand-secondary-300": "#FF7A00",
        "brand-secondary-200": "#CC6200",
        "brand-secondary-150": "#FFA94D",
        "brand-secondary-100": "#FFD8A8",
        "brand-secondary-50": "#FFF4E6",

        "brand-tertiary-100": "#D6E4F0",
        "brand-tertiary-50": "#EAF2FA",
        "brand-tertiary-10": "#F5F9FF",
      },
      fontFamily: {
        oswald: ["var(--font-oswald)", "sans-serif"],
        roboto: ["var(--font-roboto)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
