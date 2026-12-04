"use client";

import { useCallback, useEffect, useState } from "react";

/** Wishlist and recently-viewed lists live in this browser only (localStorage). */
const FAV = "nq-favs";
const REC = "nq-recent";
const EVT = "nq-store";

function read(key: string): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x)).slice(0, 50) : [];
  } catch {
    return [];
  }
}

function write(key: string, value: number[]) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked: list lasts for this visit only */ }
  window.dispatchEvent(new Event(EVT));
}

function useList(key: string) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    const sync = () => setIds(read(key));
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener("storage", sync); };
  }, [key]);
  return ids;
}

export function useFavorites() {
  const ids = useList(FAV);
  const toggle = useCallback((code: number) => {
    const cur = read(FAV);
    write(FAV, cur.includes(code) ? cur.filter((c) => c !== code) : [code, ...cur].slice(0, 50));
  }, []);
  return { ids, has: (code: number) => ids.includes(code), toggle };
}

export const useRecent = () => useList(REC);

export function pushRecent(code: number) {
  write(REC, [code, ...read(REC).filter((c) => c !== code)].slice(0, 12));
}
