import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        arena: {
          dark: "#080c14",
          surface: "#0e1524",
          card: "#141c2e",
          border: "#232f48",
          primary: "#10b981", // turf emerald
          primaryLight: "#34d399",
          primaryDark: "#047857",
          accent: "#f59e0b", // stadium gold
          accentLight: "#fbbf24",
          accentDark: "#d97706",
          cyan: "#06b6d4",
          red: "#f43f5e",
        },
      },
      backgroundImage: {
        "hero-gradient": "radial-gradient(ellipse 80% 80% at 50% -20%, rgba(16, 185, 129, 0.25), rgba(255, 255, 255, 0))",
        "stadium-glow": "radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.15), transparent 70%)",
        "gold-glow": "radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.15), transparent 70%)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;

