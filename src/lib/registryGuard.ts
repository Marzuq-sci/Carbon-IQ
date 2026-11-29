// CarbonIQ Deterministic Registry Guard
// Implements boundary validation, finite numeric clamping, Hausdorff deduplication, and bounded storage.

export const REGISTRY_CUTOFF_LIMIT = 50;
const memoryFallback = new Map<string, string>();

export function clampFiniteNumber(
  value: unknown,
  fallback: number,
  min = 0,
  max = 1_000_000_000
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  if (num < min) return min;
  if (num > max) return max;
  return Math.round(num * 10000) / 10000;
}

export function safeReadStorage<T>(key: string, fallback: T, validator?: (v: unknown) => v is T): T {
  try {
    const raw =
      typeof window !== "undefined" && window.localStorage
        ? window.localStorage.getItem(key)
        : memoryFallback.get(key) ?? null;
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): { ok: boolean; mode: "localStorage" | "memory" } {
  const serialized = JSON.stringify(value);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, serialized);
      return { ok: true, mode: "localStorage" };
    }
  } catch {
    // Quota exceeded or restricted WebView: fall back cleanly to RAM without throwing
  }
  memoryFallback.set(key, serialized);
  return { ok: true, mode: "memory" };
}

export function deduplicateHausdorff<T extends { eventUuid?: string; id?: string }>(
  items: T[],
  cutoff: number = REGISTRY_CUTOFF_LIMIT
): T[] {
  const seen = new Set<string>();
  const clean: T[] = [];
  for (const item of items) {
    const key = item.eventUuid || item.id;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    clean.push(item);
    if (clean.length >= cutoff) break;
  }
  return clean;
}

export async function computeRegistrySha256(input: string): Promise<string> {
  try {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      const bytes = new TextEncoder().encode(input);
      const digest = await window.crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    // Fallback hash for non-secure test origins
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "fnv32-" + (h >>> 0).toString(16).padStart(8, "0");
}
