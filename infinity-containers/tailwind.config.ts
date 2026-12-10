import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#071B3B", 950: "#040F24", 900: "#071B3B", 800: "#0C2550" },
        graphite: "#172B49",
        brand: { DEFAULT: "#F28C00", light: "#FFA733", dark: "#D27800" },
        mist: "#DCE4EF",
        cloud: "#F4F7FB",
        whatsapp: "#25D366",
      },
      fontFamily: {
        display: ['"Montserrat Variable"', "Montserrat", "system-ui", "sans-serif"],
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
      },
      letterSpacing: { brand: "0.32em" },
      boxShadow: {
        card: "0 1px 2px rgba(7,27,59,.06), 0 12px 32px -12px rgba(7,27,59,.18)",
        lift: "0 2px 4px rgba(7,27,59,.08), 0 28px 60px -20px rgba(7,27,59,.35)",
        glow: "0 0 0 1px rgba(242,140,0,.35), 0 10px 40px -10px rgba(242,140,0,.6)",
      },
      keyframes: {
        pulseRing: {
          "0%": { transform: "scale(1)", opacity: ".55" },
          "100%": { transform: "scale(1.7)", opacity: "0" },
        },
        drift: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
      animation: {
        pulseRing: "pulseRing 2.2s cubic-bezier(.2,.6,.4,1) infinite",
        drift: "drift 6s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
