"use client";

import React from "react";

interface IconProps {
  id: string;
  size?: number;
  className?: string;
}

export default function CarbonIQTabIcon({ id, size = 16, className = "" }: IconProps) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  switch (id) {
    case "home":
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
        </svg>
      );
    case "map":
    case "earth":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3.5 12h17" />
          <path d="M12 3a13.5 13.5 0 0 1 0 18" />
          <path d="M12 3a13.5 13.5 0 0 0 0 18" />
        </svg>
      );
    case "csv":
      return (
        <svg {...props}>
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M8 8h8" />
          <path d="M8 12h8" />
          <path d="M8 16h5" />
        </svg>
      );
    case "lab":
    case "climate":
      return (
        <svg {...props}>
          <path d="M9 3h6" />
          <path d="M10 3v5.8L5.2 17.6A2.2 2.2 0 0 0 7.1 21h9.8a2.2 2.2 0 0 0 1.9-3.4L14 8.8V3" />
          <path d="M8.5 15h7" />
        </svg>
      );
    case "weather":
      return (
        <svg {...props}>
          <path d="M17.5 18.5H8.5a4.5 4.5 0 0 1-.8-8.9A5.5 5.5 0 0 1 18.7 11a3.8 3.8 0 0 1-1.2 7.5Z" />
        </svg>
      );
    case "corridors":
      return (
        <svg {...props}>
          <path d="M12 3 4.5 6.5v5.8c0 4.6 3.1 7.6 7.5 8.7 4.4-1.1 7.5-4.1 7.5-8.7V6.5L12 3Z" />
          <path d="m9.2 12.2 2 2 3.8-4.2" />
        </svg>
      );
    case "mission":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 3.5V6M12 18v2.5M3.5 12H6M18 12h2.5" />
        </svg>
      );
    case "menu":
      return (
        <svg {...props}>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
      );
    case "close":
      return (
        <svg {...props}>
          <path d="M6 6l12 12" />
          <path d="M18 6 6 18" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg {...props}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case "external":
      return (
        <svg {...props}>
          <path d="M7 17 17 7" />
          <path d="M9 7h8v8" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      );
    case "search":
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7.5" />
          <path d="m20 20-3.8-3.8" />
        </svg>
      );
    case "guide":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.6 9.2a2.4 2.4 0 0 1 4.8.7c0 1.6-2.4 2.1-2.4 3.6" />
          <circle cx="12" cy="17" r="0.6" fill="currentColor" />
        </svg>
      );
    case "recycle":
      return (
        <svg {...props}>
          <path d="M7 19H4.8a1.8 1.8 0 0 1-1.5-2.7l2.5-4.3" />
          <path d="M11 5.2 12.8 2.5a1.8 1.8 0 0 1 3.1 0l2.4 4.2" />
          <path d="M19.5 13.5 21 16.3a1.8 1.8 0 0 1-1.5 2.7H14" />
          <path d="m16 17-2 2 2 2" />
        </svg>
      );
    case "cold":
      return (
        <svg {...props}>
          <path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9" />
        </svg>
      );
    case "leaf":
      return (
        <svg {...props}>
          <path d="M19 5c-6.5 0-12 3.5-13.5 10.5C5 18 6 19 8.5 18.5 15.5 17 19 11.5 19 5Z" />
          <path d="M6 18c2.5-2.5 5.5-5 9.5-7.5" />
        </svg>
      );
    case "compute":
      return (
        <svg {...props}>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
        </svg>
      );
    case "code":
      return (
        <svg {...props}>
          <path d="m8 7-5 5 5 5" />
          <path d="m16 7 5 5-5 5" />
          <path d="m13.5 5-3 14" />
        </svg>
      );
    case "pin":
      return (
        <svg {...props}>
          <path d="M12 21s-6.5-5.2-6.5-11a6.5 6.5 0 1 1 13 0c0 5.8-6.5 11-6.5 11Z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="5" cy="12" r="1.4" fill="currentColor" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
          <circle cx="19" cy="12" r="1.4" fill="currentColor" />
        </svg>
      );
  }
}