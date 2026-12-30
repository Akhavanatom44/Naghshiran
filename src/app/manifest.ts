import type { MetadataRoute } from "next";

/** Lets phones install the shop to the home screen like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "نقشیران | فروشگاه تجهیزات نقشه‌برداری",
    short_name: "نقشیران",
    description: "فروشگاه تخصصی تجهیزات نقشه‌برداری در اصفهان",
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "fa",
    dir: "rtl",
    background_color: "#0b1730",
    theme_color: "#0b1730",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
  };
}
