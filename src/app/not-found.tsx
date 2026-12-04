"use client";

import React, { useEffect } from "react";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function NotFound() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = window.location.pathname.toLowerCase();
    if (p.endsWith("/admin") || p.endsWith("/admin/")) {
      window.location.replace(`${basePath}/#admin`);
    }
  }, []);

  return (
    <main
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 520,
          width: "100%",
          padding: 24,
          borderRadius: 14,
          border: "1px solid var(--ciq-border, #d6cbb8)",
          background: "var(--ciq-surface, #fffdf8)",
          color: "var(--ciq-ink, #1c1917)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--ciq-accent, #b45309)",
          }}
        >
          CarbonIQ Route Recovery
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: "8px 0" }}>
          Page Not Found — Return to Workspace
        </h1>
        <p style={{ fontSize: 13, color: "var(--ciq-muted, #57534e)", margin: "0 0 18px" }}>
          This static route does not exist. All CarbonIQ modules load from the main workspace.
        </p>
        <a
          href={`${basePath}/`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 40,
            padding: "8px 18px",
            borderRadius: 8,
            background: "var(--ciq-accent, #b45309)",
            color: "#ffffff",
            fontSize: 13,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Open CarbonIQ Home
        </a>
      </div>
    </main>
  );
}
