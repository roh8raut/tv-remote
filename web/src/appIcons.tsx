import type { ReactNode } from "react";

// Brand look per app id (ids match server/apps.mjs). `bg` is a CSS gradient
// for the tile; `fg` the name-label color. Inline SVG keeps it asset-free and
// crisp at any size. Unknown ids fall back to a neutral tile in App.tsx.

type Brand = { bg: string; fg: string; icon: ReactNode };

export const BRANDS: Record<string, Brand> = {
  youtube: {
    bg: "linear-gradient(135deg, #ff5a5a 0%, #e60000 100%)",
    fg: "rgba(255,255,255,0.85)",
    icon: (
      <svg viewBox="0 0 48 34" height="34" aria-hidden="true">
        <rect width="48" height="34" rx="9" fill="#fff" />
        <path d="M20 10l12 7-12 7z" fill="#e60000" />
      </svg>
    ),
  },
  netflix: {
    bg: "linear-gradient(135deg, #2a2a2e 0%, #0a0a0b 100%)",
    fg: "rgba(255,255,255,0.7)",
    icon: (
      <svg viewBox="0 0 22 34" height="34" aria-hidden="true">
        <path d="M3 1h5l6 16V1h5v32h-5L8 15v18H3z" fill="#e50914" />
      </svg>
    ),
  },
  prime: {
    bg: "linear-gradient(135deg, #4fc3f7 0%, #0b84c4 100%)",
    fg: "rgba(255,255,255,0.85)",
    icon: (
      <svg viewBox="0 0 110 40" height="30" aria-hidden="true">
        <text x="2" y="26" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="26" fill="#fff">
          prime
        </text>
        <path d="M6 33c22 7 44 7 66 0" stroke="#1ad1ff" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    ),
  },
  spotify: {
    bg: "linear-gradient(135deg, #4bec7b 0%, #16a34a 100%)",
    fg: "rgba(0,0,0,0.7)",
    icon: (
      <svg viewBox="0 0 34 34" height="34" aria-hidden="true">
        <circle cx="17" cy="17" r="17" fill="#0b0b0f" />
        <path
          d="M9 14c6-1.5 12-.8 16 1.5M9.5 18c5-1.2 9.5-.6 13 1.5M10 22c3.8-.9 7.3-.4 10 1.2"
          stroke="#4bec7b"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
};
