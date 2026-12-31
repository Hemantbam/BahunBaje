"use client";
import { useParams } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { translator, type Lang } from "./i18n";

export function useI18n() {
  const lang = useParams<{ lang: Lang }>().lang;
  return { lang, t: translator(lang) };
}

const cache = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function read<V>(key: string, fallback: V): V {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    // Storage can be blocked by the browser; the page still works without it.
    return (cache.get(key)?.value as V) ?? fallback;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as V;
  let value = fallback;
  try {
    if (raw !== null) value = JSON.parse(raw);
  } catch {
    // Corrupt entry: fall back, and let the next write replace it.
  }
  cache.set(key, { raw, value });
  return value;
}

/** State kept on this device. `fallback` must be a stable reference. */
export function useStored<V>(key: string, fallback: V) {
  const value = useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      window.addEventListener("storage", onChange);
      return () => {
        listeners.delete(onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    () => read(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (update: (previous: V) => V) => {
      const next = update(read(key, fallback));
      const raw = JSON.stringify(next);
      cache.set(key, { raw, value: next });
      try {
        localStorage.setItem(key, raw);
      } catch {
        // Kept in memory for this visit only.
      }
      listeners.forEach((l) => l());
    },
    [key, fallback],
  );
  return [value, set] as const;
}

export type Booking = {
  id: string;
  /** Path of the provider's page without the language, e.g. "priests/x". */
  provider: string;
  providerName: { en: string; ne: string };
  service: { en: string; ne: string };
  ritual?: string;
  date: string;
  time: string;
  mode: "home" | "online";
  place: string;
  samagri: "self" | "priest";
  price: number;
  status: "requested" | "cancelled";
};
export const NO_BOOKINGS: Booking[] = [];
export const NO_SLUGS: string[] = [];
