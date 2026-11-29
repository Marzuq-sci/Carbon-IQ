"use client";

import React from "react";

export type ActionIconName =
  | "SOS"
  | "COMPLIANCE"
  | "EXPAND"
  | "SCROLL_DOWN"
  | "CLOSE"
  | "CALENDAR_ICS"
  | "CALENDAR_PLUS"
  | "RECEIPT"
  | "PRINT"
  | "EXPORT_JSON"
  | "RIDE_PLUS"
  | "LOCK"
  | "UNLOCK"
  | "EYE"
  | "EAR"
  | "WHEELCHAIR"
  | "PARKING"
  | "PLANE"
  | "RAIL"
  | "REFRESH"
  | "SPEAKER"
  | "HOSPITAL";

export function ActionIcon({
  name,
  className = "ciq-ic",
}: {
  name: ActionIconName;
  className?: string;
}) {
  switch (name) {
    case "SOS":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l7 3v5.5c0 4.8-3 8.9-7 10.5-4-1.6-7-5.7-7-10.5V6l7-3z" />
          <path d="M12 8v4.5" />
          <circle cx="12" cy="16" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "COMPLIANCE":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
          <path d="M14 3v5h5" />
          <path d="M9 14l2 2 4-4" />
        </svg>
      );
    case "EXPAND":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 3h6v6" />
          <path d="M10 14L21 3" />
          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
        </svg>
      );
    case "SCROLL_DOWN":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14" />
          <path d="M6 13l6 6 6-6" />
        </svg>
      );
    case "CLOSE":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 6L6 18" />
          <path d="M6 6l12 12" />
        </svg>
      );
    case "CALENDAR_ICS":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
          <path d="M12 13v5M9.5 15.5L12 18l2.5-2.5" />
        </svg>
      );
    case "CALENDAR_PLUS":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
          <path d="M12 13v5M9.5 15.5h5" />
        </svg>
      );
    case "RECEIPT":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
          <path d="M9 8h6M9 12h4" />
          <path d="M13 15l1.5 1.5L17 14" />
        </svg>
      );
    case "PRINT":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9V3h12v6" />
          <rect x="4" y="9" width="16" height="8" rx="2" />
          <path d="M6 14h12v7H6v-7z" />
        </svg>
      );
    case "EXPORT_JSON":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9l-6-6z" />
          <path d="M14 3v6h6" />
          <path d="M12 12v6M9.5 15.5L12 18l2.5-2.5" />
        </svg>
      );
    case "RIDE_PLUS":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 13l1.5-4.5A2 2 0 018.4 7h7.2a2 2 0 011.9 1.5L19 13" />
          <rect x="4" y="13" width="16" height="5" rx="1.5" />
          <circle cx="7.5" cy="18" r="1.5" />
          <circle cx="16.5" cy="18" r="1.5" />
          <path d="M12 3v3M10.5 4.5h3" />
        </svg>
      );
    case "LOCK":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 018 0v4" />
        </svg>
      );
    case "UNLOCK":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 017.5-2" />
        </svg>
      );
    case "EYE":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "EAR":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 10a5 5 0 00-10 0c0 2.5 1.5 3.7 2.5 5 .7.9 1 1.7 1 2.8a2.2 2.2 0 004.4 0" />
          <path d="M18 15h4M20 13v4" />
        </svg>
      );
    case "WHEELCHAIR":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="10" cy="5.5" r="1.8" />
          <path d="M10 7.5v5.5h5.5l2.5 5" />
          <path d="M8.5 11.5a5 5 0 106.2 6.8" />
        </svg>
      );
    case "PARKING":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M9.5 17V7h3.8a2.7 2.7 0 010 5.4H9.5" />
        </svg>
      );
    case "PLANE":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12l-6.5-1.2L10 4H8l2 6.8-5-.7L3.3 7.8H2l1.2 4.2L2 16.2h1.3L5 13.9l5-.7L8 20h2l4.5-6.8L21 12z" />
        </svg>
      );
    case "RAIL":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="6" y="3" width="12" height="14" rx="2.5" />
          <path d="M6 12h12M9 17l-2.5 4M15 17l2.5 4M9.5 15h.01M14.5 15h.01" />
        </svg>
      );
    case "HOSPITAL":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case "SPEAKER":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 010 7" />
          <path d="M18.5 5.5a9 9 0 010 13" />
        </svg>
      );
    case "REFRESH":
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 12a8 8 0 01-14.3 4.8" />
          <path d="M4 12a8 8 0 0114.3-4.8" />
          <path d="M18.5 4v3.5H15" />
          <path d="M5.5 20v-3.5H9" />
        </svg>
      );
  }
}
