"use client";

import { useEffect } from "react";
import { pushRecent } from "@/lib/shop-store";

/** Remembers this product in the visitor's "recently viewed" shelf. */
export default function TrackView({ code }: { code: number }) {
  useEffect(() => pushRecent(code), [code]);
  return null;
}
