"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Ensures clean scroll-to-top whenever navigating between public routes */
export function ScrollToTopOnRoute() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname]);

  return null;
}
