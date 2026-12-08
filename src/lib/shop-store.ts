"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Wishlist and recently-viewed lists live in this browser only (localStorage), shared by every card through one store. */
const FAV = "nq-favs";
const REC = "nq-recent";
const EMPTY: number[] = [];
const cache: Record<string, number[] | undefined> = {};
const listeners = new Set<() => void>();
let wired = false;

function read(key: string): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x)).slice(0, 50) : [];
  } catch {
    return [];
  }
}
const load = (key: string) => (cache[key] ??= read(key));
const emit = () => listeners.forEach((l) => l());

function write(key: string, value: number[]) {
  cache[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked: list lasts for this visit only */ }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!wired) {
    wired = true;
    window.addEventListener("storage", () => { delete cache[FAV]; delete cache[REC]; emit(); });
  }
  return () => { listeners.delete(cb); };
}
const getFav = () => load(FAV);
const getRec = () => load(REC);
const getServer = () => EMPTY;

export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, getFav, getServer);
  const toggle = useCallback((code: number) => {
    const cur = load(FAV);
    write(FAV, cur.includes(code) ? cur.filter((c) => c !== code) : [code, ...cur].slice(0, 50));
  }, []);
  return { ids, has: (code: number) => ids.includes(code), toggle };
}

export const useRecent = () => useSyncExternalStore(subscribe, getRec, getServer);

export function pushRecent(code: number) {
  write(REC, [code, ...load(REC).filter((c) => c !== code)].slice(0, 12));
}
