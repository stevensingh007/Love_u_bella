"use client";

import { useEffect, ReactNode } from "react";
// Updated to use the new non-deprecated 'lenis' package name
import Lenis from "@studio-freight/lenis";

export const LenisScroll = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.18,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.2,
      infinite: false,
    });

    // Use a single shared RAF loop with clean teardown
    let rafId = 0;
    let isDestroyed = false;
    function raf(time: number) {
      if (isDestroyed) return;
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      isDestroyed = true;
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
};
