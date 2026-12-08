"use client";

import { useEffect } from "react";
import { useI18n } from "../lib/i18n";
import { translateTextForLocale } from "../lib/i18nFull";

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "INPUT", "SELECT", "OPTION", "SVG", "PATH"]);
const ORIGINALS = new WeakMap<Text, string>();

export default function GlobalLocaleTranslator() {
  const { locale } = useI18n();

  useEffect(() => {
    if (typeof document === "undefined" || !document.body) return;

    const applyToTextNode = (node: Text) => {
      const parent = node.parentElement;
      if (!parent || SKIP_TAGS.has(parent.tagName)) return;
      if (parent.closest("[data-no-translate=\x27true\x27]")) return;

      if (!ORIGINALS.has(node)) {
        ORIGINALS.set(node, node.nodeValue || "");
      }
      const original = ORIGINALS.get(node) || "";
      if (!original.trim()) return;

      const nextVal = locale === "en" ? original : translateTextForLocale(original, locale);
      if (node.nodeValue !== nextVal) {
        node.nodeValue = nextVal;
      }
    };

    const walk = (root: Node) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let cur = walker.nextNode();
      while (cur) {
        applyToTextNode(cur as Text);
        cur = walker.nextNode();
      }
    };

    walk(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "characterData" && m.target.nodeType === Node.TEXT_NODE) {
          applyToTextNode(m.target as Text);
        } else if (m.type === "childList") {
          m.addedNodes.forEach((added) => {
            if (added.nodeType === Node.TEXT_NODE) {
              applyToTextNode(added as Text);
            } else if (added.nodeType === Node.ELEMENT_NODE) {
              walk(added);
            }
          });
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, [locale]);

  return null;
}
