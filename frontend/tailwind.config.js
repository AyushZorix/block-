/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink:      "#0d0b08",
        ivory:    "#f8f5f0",
        bg:       "#0d0b08",
        surface:  "#14110d",
        surface2: "#1b1611",
        surface3: "#241d15",
        border:   "#2c241b",
        border2:  "#3a2f23",
        primary:  "#10b981", // Medical Emerald
        accent:   "#10b981", 
        cyan:     "#0ea5e9", // Medical Cyan
        success:  "#10b981",
        warning:  "#f59e0b",
        danger:   "#ef4444",
        muted:    "#857a6c",
        subtle:   "#473b2e",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        display: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-card":   "linear-gradient(135deg, #111827 0%, #030712 100%)",
        "gradient-primary":"linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)",
        "gradient-success":"linear-gradient(135deg, #10b981 0%, #059669 100%)",
        "gradient-danger": "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
        "gradient-warning":"linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
        "gradient-cyan":   "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
      },
      boxShadow: {
        "card":    "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)",
        "card-lg": "0 4px 16px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.3)",
        "glow-primary": "0 0 20px rgba(16,185,129,0.25)",
        "glow-success": "0 0 20px rgba(16,185,129,0.2)",
        "glow-danger":  "0 0 20px rgba(239,68,68,0.2)",
        "glow-cyan":    "0 0 20px rgba(14,165,233,0.2)",
      },
      animation: {
        "fade-in":    "fadeIn 0.3s ease-out",
        "slide-up":   "slideUp 0.3s ease-out",
        "slide-in":   "slideIn 0.25s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "shimmer":    "shimmer 2s linear infinite",
        "count-up":   "countUp 0.6s ease-out",
      },
      keyframes: {
        fadeIn:   { from:{opacity:0}, to:{opacity:1} },
        slideUp:  { from:{opacity:0,transform:"translateY(8px)"}, to:{opacity:1,transform:"translateY(0)"} },
        slideIn:  { from:{opacity:0,transform:"translateX(-8px)"}, to:{opacity:1,transform:"translateX(0)"} },
        shimmer:  { "0%":{backgroundPosition:"-200% 0"}, "100%":{backgroundPosition:"200% 0"} },
        countUp:  { from:{opacity:0,transform:"translateY(4px)"}, to:{opacity:1,transform:"translateY(0)"} },
      },
    },
  },
  plugins: [],
};
