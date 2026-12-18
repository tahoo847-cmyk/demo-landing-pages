import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { brand: { DEFAULT: "var(--brand)", dark: "var(--brand-dark)" }, ink: "#f7f7f7", mist: "#1a1a1a", base: "#111111" },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"], display: ["var(--font-display)", "system-ui", "sans-serif"] },
      maxWidth: { site: "1440px" },
    },
  },
} satisfies Config;
