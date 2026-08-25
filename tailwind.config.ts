import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        void: "#07070A",
        panel: "#0D0D12",
        panel2: "#121218",
        hairline: "#232030",
        violet: {
          DEFAULT: "#7C3AED",
          dim: "#4C2A8C",
          glow: "#A78BFA",
        },
        signal: {
          DEFAULT: "#3FEBA5", // terminal green, used sparingly
          dim: "#1F6B4C",
        },
        alert: "#E8493A",
        bone: "#C9C6D4",
        mute: "#6E6B7E",
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "'IBM Plex Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
        display: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        scanlines:
          "repeating-linear-gradient(to bottom, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px)",
        vignette:
          "radial-gradient(120% 120% at 50% -10%, rgba(124,58,237,0.10) 0%, rgba(7,7,10,0) 55%)",
      },
      keyframes: {
        flicker: {
          "0%, 100%": { opacity: "1" },
          "92%": { opacity: "1" },
          "93%": { opacity: "0.82" },
          "94%": { opacity: "1" },
          "96%": { opacity: "0.88" },
          "97%": { opacity: "1" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        drift: {
          "0%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
          "100%": { transform: "translateY(0px)" },
        },
      },
      animation: {
        flicker: "flicker 7s infinite",
        pulseGlow: "pulseGlow 2.4s ease-in-out infinite",
        drift: "drift 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
