"use client";

import React, { useState } from "react";

const REPO_URL = "https://github.com/Marzuq-sci/Carbon-IQ";
const ANDROID_LOCAL_APK = "./downloads/android/carboniq-v5-latest.apk";
const ANDROID_CI_URL = `${REPO_URL}/actions`;
const IOS_LOCAL_IPA = "./downloads/ios/carboniq-v5-latest.ipa";
const IOS_CI_URL = `${REPO_URL}/actions`;

export default function MobileAppDownloadModal({
  open,
  nightMode,
  onClose,
  onNotify,
}: {
  open: boolean;
  nightMode: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [platform, setPlatform] = useState<"android" | "ios">("android");

  if (!open) return null;

  const panel = nightMode
    ? "border-slate-700/90 bg-[#0B1220] text-slate-100"
    : "border-slate-200 bg-white text-[#0B1B36]";
  const inner = nightMode
    ? "border-slate-800 bg-[#060B14] text-slate-200"
    : "border-slate-200 bg-[#F7F9FD] text-slate-700";
  const muted = nightMode ? "text-slate-400" : "text-slate-600";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Download CarbonIQ for Android and iOS"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-xs sm:items-center"
    >
      <div className={`w-full max-w-xl rounded-3xl border p-5 shadow-2xl space-y-4 ${panel}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-[#FFCC00]">
              Offline Mobile Install · Android &amp; iOS
            </div>
            <h2 className="mt-0.5 text-lg font-black">Get CarbonIQ v5 on Your Phone</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`h-8 rounded-xl border px-3 text-xs font-bold ${
              nightMode ? "border-slate-700 text-slate-200" : "border-slate-300 text-slate-700"
            }`}
          >
            Close
          </button>
        </div>

        {/* Platform Switcher */}
        <div className={`grid grid-cols-2 gap-1.5 rounded-2xl border p-1.5 ${inner}`}>
          <button
            type="button"
            onClick={() => setPlatform("android")}
            className={`h-10 rounded-xl text-xs font-black transition ${
              platform === "android"
                ? "bg-[#FFCC00] text-slate-950"
                : nightMode
                ? "text-slate-300 hover:bg-slate-800"
                : "text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            Android (.APK)
          </button>
          <button
            type="button"
            onClick={() => setPlatform("ios")}
            className={`h-10 rounded-xl text-xs font-black transition ${
              platform === "ios"
                ? "bg-[#003399] text-[#FFCC00]"
                : nightMode
                ? "text-slate-300 hover:bg-slate-800"
                : "text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            iOS (iPhone / .IPA)
          </button>
        </div>

        {platform === "android" ? (
          <div className={`rounded-2xl border p-4 space-y-3 ${inner}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-black">Android Offline Package (.APK)</div>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-black text-emerald-400">
                Capacitor Native
              </span>
            </div>
            <p className={`text-xs leading-relaxed ${muted}`}>
              Installs full CarbonIQ v5 offline on Android—including the Stranded SOS Beacon,
              Global Corridor arrival hub, Accra rail ground truth, and 9-chapter manual.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <a
                href={ANDROID_CI_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onNotify("Opening latest GitHub Actions Android APK build")}
                className="flex h-11 items-center justify-center rounded-xl bg-[#FFCC00] px-4 text-xs font-black text-slate-950 hover:bg-[#f2c200]"
              >
                Download Latest APK (CI)
              </a>
              <a
                href={ANDROID_LOCAL_APK}
                download="carboniq-v5-latest.apk"
                onClick={() => onNotify("Downloading from /downloads/android/")}
                className={`flex h-11 items-center justify-center rounded-xl border px-4 text-xs font-bold hover:border-[#FFCC00] ${
                  nightMode ? "border-slate-700 text-slate-100" : "border-slate-300 text-slate-800"
                }`}
              >
                Direct /downloads/android/
              </a>
            </div>
            <p className={`text-[11px] ${muted}`}>
              Path: <code className="font-mono">public/downloads/android/carboniq-v5-latest.apk</code>{" "}
              · Always verify the SHA-256 provenance bundle from GitHub Actions before installing.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className={`rounded-2xl border p-4 space-y-2 ${inner}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-black">Option 1: Instant iPhone Install (Recommended)</div>
                <span className="rounded-full bg-[#003399] px-2.5 py-0.5 text-[10px] font-black text-[#FFCC00]">
                  Zero App Store Wait
                </span>
              </div>
              <ol className={`list-decimal pl-4 text-xs space-y-1 ${muted}`}>
                <li>Open CarbonIQ in <strong>Safari</strong> on your iPhone or iPad.</li>
                <li>Tap the <strong>Share</strong> icon (square with upward arrow).</li>
                <li>Tap <strong>Add to Home Screen</strong> -&gt; <strong>Add</strong> for full-screen app mode.</li>
              </ol>
            </div>

            <div className={`rounded-2xl border p-4 space-y-2.5 ${inner}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-black">Option 2: Native iOS Project &amp; .IPA Build</div>
                <span className="rounded-full bg-slate-700/60 px-2.5 py-0.5 text-[10px] font-bold text-slate-200">
                  ios/ + macOS CI
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${muted}`}>
                iOS does not run Android <code className="font-mono">.apk</code> files. Native iOS
                builds compile from <code className="font-mono">ios/</code> into an{" "}
                <code className="font-mono">.ipa</code> package for Xcode, TestFlight, or Apple
                Developer signing.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <a
                  href={IOS_CI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onNotify("Opening macOS iOS .ipa CI workflow")}
                  className="flex h-11 items-center justify-center rounded-xl bg-[#003399] px-4 text-xs font-black text-[#FFCC00] hover:bg-[#0044B8]"
                >
                  Get iOS .IPA Build (CI)
                </a>
                <a
                  href={IOS_LOCAL_IPA}
                  download="carboniq-v5-latest.ipa"
                  onClick={() => onNotify("Downloading from /downloads/ios/")}
                  className={`flex h-11 items-center justify-center rounded-xl border px-4 text-xs font-bold hover:border-[#FFCC00] ${
                    nightMode ? "border-slate-700 text-slate-100" : "border-slate-300 text-slate-800"
                  }`}
                >
                  Direct /downloads/ios/
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}