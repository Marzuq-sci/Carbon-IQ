"use client";

import React, { useEffect, useState } from "react";
import { ActionIcon } from "@/components/ActionIcons";

const STORAGE_KEY = "carboniq_tap_to_speak_v1";

function describeElement(target: EventTarget | null): string {
  if (!(target instanceof Element)) return "";
  const interactive = target.closest("button, a, [role='tab'], [role='button'], input, select");
  const el = interactive || target;
  if (el.closest("[data-ciq-speak-ignore='true']")) return "";

  const ariaLabel = el.getAttribute("aria-label")?.trim();
  if (ariaLabel) return ariaLabel;

  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) {
    const id = el.getAttribute("id");
    const labelText = id ? document.querySelector(`label[for="${id}"]`)?.textContent?.trim() : "";
    const val = "value" in el ? String(el.value || "").trim() : "";
    return [labelText || el.getAttribute("placeholder") || "Field", val].filter(Boolean).join(", ");
  }

  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  return text.slice(0, 140);
}

export default function TapToSpeakToggle() {
  const [enabled, setEnabled] = useState<boolean>(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") {
        setEnabled(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const speak = (phrase: string) => {
    if (!phrase || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(phrase);
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech engine errors
    }
  };

  useEffect(() => {
    if (!enabled) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      return;
    }

    const handlePointerOrClick = (e: Event) => {
      const phrase = describeElement(e.target);
      if (phrase) speak(phrase);
    };

    const handleFocusIn = (e: FocusEvent) => {
      const phrase = describeElement(e.target);
      if (phrase) speak(phrase);
    };

    document.addEventListener("pointerdown", handlePointerOrClick, true);
    document.addEventListener("focusin", handleFocusIn, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerOrClick, true);
      document.removeEventListener("focusin", handleFocusIn, true);
    };
  }, [enabled]);

  const toggleSpeak = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage restrictions
    }
    if (next) {
      speak("Tap to speak enabled. Tap any button or control to hear what it does.");
    }
  };

  return (
    <span data-ciq-speak-ignore="true">
      <button
        type="button"
        onClick={toggleSpeak}
        aria-pressed={enabled}
        aria-label={enabled ? "Tap to speak on. Tap to turn off." : "Tap to speak off. Tap to speak what you touch."}
        title={enabled ? "Tap-to-Speak: ON (click to turn off)" : "Tap-to-Speak: OFF (click to read tapped controls aloud)"}
        className={enabled ? "ciq-btn-outline ciq-btn-speak-active" : "ciq-btn-outline"}
      >
        <ActionIcon name="SPEAKER" />
        <span>{enabled ? "Speak ON" : "Tap to Speak"}</span>
      </button>
    </span>
  );
}