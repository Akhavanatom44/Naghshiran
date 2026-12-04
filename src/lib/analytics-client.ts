"use client";

/** First-party, cookie-less visit statistics. No IP address is stored. */
function visitorId(): string {
  try {
    let id = localStorage.getItem("rg_vid");
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("rg_vid", id);
    }
    return id;
  } catch {
    return "";
  }
}

/** Where this visit started (kept for the browser tab session). */
function origin(): { ref: string; utm: string } {
  try {
    const saved = sessionStorage.getItem("rg_origin");
    if (saved) return JSON.parse(saved);
    let ref = "";
    try {
      ref = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {
      ref = "";
    }
    const utm = new URLSearchParams(location.search).get("utm_source")?.slice(0, 40) ?? "";
    const value = { ref, utm };
    sessionStorage.setItem("rg_origin", JSON.stringify(value));
    return value;
  } catch {
    return { ref: "", utm: "" };
  }
}

export function track(type: "view" | "product_click" | "add_to_cart", extra: { path?: string; product?: number } = {}) {
  try {
    if (navigator.doNotTrack === "1") return;
    if ((window as unknown as { __rgSkipTrack?: boolean }).__rgSkipTrack) return;
    const vid = visitorId();
    if (!vid) return;
    const { ref, utm } = origin();
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, path: extra.path ?? location.pathname, product: extra.product, vid, ref, utm }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* statistics must never break the shop */
  }
}
