"use client";

import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

const box = (size: number): React.CSSProperties => ({
  width: `${size}px`,
  height: `${size}px`,
  minWidth: `${size}px`,
  minHeight: `${size}px`,
  display: "inline-block",
});

export function SosIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M18.4 5.6l-3.2 3.2M8.8 15.2l-3.2 3.2" strokeLinecap="round" />
    </svg>
  );
}

export function WarningTriangleIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden="true">
      <path d="M12 3.5L21 19.5H3L12 3.5z" strokeLinejoin="round" />
      <path d="M12 9.5v4.5" strokeLinecap="round" />
      <circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GlobeTravelIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14.5 14.5 0 0 1 0 18a14.5 14.5 0 0 1 0-18z" />
    </svg>
  );
}

export function DownloadPhoneIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M12 7.5v6.5" strokeLinecap="round" />
      <path d="M9.5 11.5L12 14l2.5-2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="18.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BookDocsIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v17.5H7A2.5 2.5 0 0 0 4.5 23V5.5z" />
      <path d="M8 7.5h8M8 11.5h6" strokeLinecap="round" />
    </svg>
  );
}

export function ShieldCheckIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <path d="M12 3l8 4v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V7l8-4z" />
      <path d="M8.5 12.2l2.3 2.3 4.8-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SunMoonIcon({ nightMode, className = "h-4 w-4", size = 16 }: IconProps & { nightMode: boolean }) {
  if (nightMode) {
    return (
      <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
    </svg>
  );
}

export function StreetNavIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <path d="M4 20L9 4h6l5 16" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 7v2.5M12 13v2.5M12 18.5V20" strokeLinecap="round" />
    </svg>
  );
}

export function VaultIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 7.5v2M12 14.5v2M7.5 12h2M14.5 12h2" strokeLinecap="round" />
    </svg>
  );
}

export function LabFlaskIcon({ className = "h-4 w-4", size = 16 }: IconProps) {
  return (
    <svg style={box(size)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className={className} aria-hidden="true">
      <path d="M9 3h6M10 3v6.2L5.5 17.5A2 2 0 0 0 7.3 20.5h9.4a2 2 0 0 0 1.8-3L14 9.2V3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.5 15h9" strokeLinecap="round" />
    </svg>
  );
}