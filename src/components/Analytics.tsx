"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { track } from "@/lib/analytics-client";

/** Records one page view per navigation (staff browsing the shop is ignored). */
export default function Analytics() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const staff = !!user?.isAdmin;
  useEffect(() => {
    (window as unknown as { __rgSkipTrack?: boolean }).__rgSkipTrack = staff;
  }, [staff]);
  useEffect(() => {
    if (loading || staff || pathname.startsWith("/admin")) return;
    track("view", { path: pathname });
  }, [pathname, loading, staff]);
  return null;
}
