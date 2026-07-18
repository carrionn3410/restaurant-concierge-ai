import type { Config } from "tailwindcss";
import path from "path";

// Chemins absolus : le dev server peut être lancé depuis un autre cwd.
const src = path.join(__dirname, "src");

const config: Config = {
  darkMode: ["class"],
  content: [
    path.join(src, "pages/**/*.{js,ts,jsx,tsx,mdx}"),
    path.join(src, "components/**/*.{js,ts,jsx,tsx,mdx}"),
    path.join(src, "app/**/*.{js,ts,jsx,tsx,mdx}"),
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        muted: "var(--muted-foreground)",
        faint: "var(--faint)",
        hairline: "var(--border)",
        accent: "var(--accent)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        good: "var(--good)",
        "good-text": "var(--good-text)",
        warning: "var(--warning)",
        critical: "var(--critical)",
      },
      borderColor: {
        DEFAULT: "var(--border)",
      },
    },
  },
  plugins: [],
};
export default config;
