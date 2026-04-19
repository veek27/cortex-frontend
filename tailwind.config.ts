import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#060608",
          900: "#0b0b10",
          800: "#13131a",
          700: "#1c1c26",
          600: "#2a2a38",
          500: "#3a3a4d",
          400: "#6b6b82",
          300: "#a0a0b8",
          200: "#d0d0dc",
        },
        accent: {
          DEFAULT: "#7c5cff", // electric violet
          glow:    "#a78bff",
          hot:     "#ff5cb1", // pink for peaks
          cool:    "#5cc8ff", // cyan for calm
        },
      },
      fontFamily: {
        display: ["'Inter Tight'", "Inter", "system-ui", "sans-serif"],
        sans:    ["Inter", "system-ui", "sans-serif"],
        mono:    ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 4s ease-in-out infinite",
        "float":      "float 6s ease-in-out infinite",
        "shimmer":    "shimmer 2.5s linear infinite",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%":     { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(124,92,255,0.06) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(124,92,255,0.06) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(124,92,255,0.25), transparent 60%)",
      },
    },
  },
  plugins: [],
};

export default config;
