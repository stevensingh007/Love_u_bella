"use client";

import { useEffect } from "react";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function trackEvent(event: string) {
  if (typeof window === "undefined") return;
  fetch(`${basePath}/api/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "button", event }),
    keepalive: true,
  }).catch(() => {});
}

function getTargetLabel(target: EventTarget | null): string {
  if (!(target instanceof Element)) return "page_tap";
  const interactive = target.closest("button, a, [role='button'], [role='slider'], input, select");
  if (!interactive) return "page_tap";

  const aria = interactive.getAttribute("aria-label");
  if (aria && aria.trim()) return aria.trim().slice(0, 60);

  const text = (interactive.textContent || "").replace(/\s+/g, " ").trim();
  if (text) return text.slice(0, 60);

  return interactive.tagName.toLowerCase();
}

export const ActivityTracker = () => {
  useEffect(() => {
    // Skip tracking on the private stats dashboard itself
    if (window.location.pathname.endsWith("/stats")) return;

    // 1. Record 1 visit per browser session
    try {
      const key = "love-bella-visit-tracked";
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        fetch(`${basePath}/api/track`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "visit" }),
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // ignore storage errors
    }

    // 2. Capture where the visitor taps/clicks on the page
    const handlePointerDown = (e: PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const docHeight = Math.max(document.documentElement.scrollHeight, vh);
      const xPct = (e.clientX / vw) * 100;
      const yPct = (e.clientY / vh) * 100;
      const docYPct = ((e.clientY + window.scrollY) / docHeight) * 100;
      const label = getTargetLabel(e.target);

      fetch(`${basePath}/api/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "tap",
          xPct,
          yPct,
          docYPct,
          label,
          viewport: `${vw}x${vh}`,
        }),
        keepalive: true,
      }).catch(() => {});
    };

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return null;
};
