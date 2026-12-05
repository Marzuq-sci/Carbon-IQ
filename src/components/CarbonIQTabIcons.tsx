"use client";

import React, { useId } from "react";

export type CarbonIQTabKey =
  | "home"
  | "map"
  | "csv"
  | "lab"
  | "weather"
  | "corridors"
  | "mission"
  | string;

interface CarbonIQTabIconProps {
  id: CarbonIQTabKey;
  size?: number;
  className?: string;
}

export function CarbonIQTabIcon({ id, size = 18, className = "" }: CarbonIQTabIconProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const key = String(id || "home").toLowerCase();

  switch (key) {
    case "home":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-hg`} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="9.5" fill={`url(#${uid}-hg)`} fillOpacity="0.18" stroke={`url(#${uid}-hg)`} strokeWidth="1.8" />
          <polygon points="15.8,8.2 13.6,13.6 8.2,15.8 10.4,10.4" fill={`url(#${uid}-hg)`} />
          <circle cx="12" cy="12" r="1.7" fill="#ecfdf5" />
        </svg>
      );

    case "map":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-mg`} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <circle cx="11.5" cy="12.5" r="8.5" fill={`url(#${uid}-mg)`} fillOpacity="0.2" stroke={`url(#${uid}-mg)`} strokeWidth="1.7" />
          <ellipse cx="11.5" cy="12.5" rx="4.1" ry="8.5" stroke="#38bdf8" strokeWidth="1.4" />
          <path d="M3.4 12.5H19.6M4.8 8.7H18.2M4.8 16.3H18.2" stroke="#60a5fa" strokeWidth="1.2" strokeOpacity="0.85" />
          <circle cx="17.8" cy="6.2" r="3" fill="#fb7185" stroke="#fff1f2" strokeWidth="1.2" />
        </svg>
      );

    case "csv":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-cg`} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill={`url(#${uid}-cg)`} fillOpacity="0.16" stroke={`url(#${uid}-cg)`} strokeWidth="1.7" />
          <rect x="7" y="13" width="2.4" height="4.5" rx="1" fill="#fbbf24" />
          <rect x="10.8" y="9.5" width="2.4" height="8" rx="1" fill="#f97316" />
          <rect x="14.6" y="6.8" width="2.4" height="10.7" rx="1" fill="#34d399" />
        </svg>
      );

    case "lab":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-lg`} x1="2" y1="4" x2="22" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <ellipse cx="12" cy="12" rx="9.2" ry="4.2" transform="rotate(30 12 12)" stroke={`url(#${uid}-lg)`} strokeWidth="1.7" fill="#a855f7" fillOpacity="0.1" />
          <ellipse cx="12" cy="12" rx="9.2" ry="4.2" transform="rotate(-30 12 12)" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.7" fill="#22d3ee" stroke="#f5d0fe" strokeWidth="1.1" />
        </svg>
      );

    case "weather":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-wg`} x1="5" y1="10" x2="20" y2="19" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
          <circle cx="15.8" cy="7.6" r="3.6" fill="#facc15" stroke="#f59e0b" strokeWidth="1.2" />
          <path d="M7.5 18.5h9.6a3.4 3.4 0 0 0 .4-6.77A4.9 4.9 0 0 0 8.1 10.6a3.6 3.6 0 0 0-.6 7.9Z" fill={`url(#${uid}-wg)`} fillOpacity="0.28" stroke={`url(#${uid}-wg)`} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M8.5 21l1-1.6M12.5 21l1-1.6M16.2 21l1-1.6" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case "corridors":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sg`} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <path d="M12 2.8 19.5 6v5.4c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V6L12 2.8Z" fill={`url(#${uid}-sg)`} fillOpacity="0.2" stroke={`url(#${uid}-sg)`} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m8.8 12.1 2.2 2.2 4.4-4.6" stroke="#14b8a6" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "mission":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-dg`} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="55%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="9.2" stroke={`url(#${uid}-dg)`} strokeWidth="1.9" fill="#f43f5e" fillOpacity="0.14" />
          <circle cx="12" cy="12" r="5.3" stroke="#10b981" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="2.2" fill="#fbbf24" />
        </svg>
      );

    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="#38bdf8" fillOpacity="0.2" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3" fill="#10b981" />
        </svg>
      );
  }
}

export default CarbonIQTabIcon;
