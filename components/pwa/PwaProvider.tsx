"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Share, PlusSquare, Sparkles } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export const PwaProvider = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [showPromptBanner, setShowPromptBanner] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Register Service Worker & handle automatic updates
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
    let refreshing = false;
    let registration: ServiceWorkerRegistration | undefined;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && registration) {
        registration.update().catch(() => {});
      }
    };

    const handleControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    const registerServiceWorker = () => {
      navigator.serviceWorker
        .register(`${basePath}/sw.js`)
        .then((reg) => {
          registration = reg;
          console.log("Service Worker registered successfully with scope:", reg.scope);

          reg.update().catch(() => {});

          if (reg.waiting && navigator.serviceWorker.controller) {
            reg.waiting.postMessage({ type: "SKIP_WAITING" });
          }

          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                newWorker.postMessage({ type: "SKIP_WAITING" });
              }
            });
          });
        })
        .catch((err) => {
          console.warn("Service Worker registration failed:", err);
        });
    };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (document.readyState === "complete") {
      registerServiceWorker();
    } else {
      window.addEventListener("load", registerServiceWorker);
    }

    return () => {
      window.removeEventListener("load", registerServiceWorker);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    };
  }, []);

  useEffect(() => {
    // Check if running in standalone (installed PWA) mode
    const checkStandalone = () => {
      const isStandaloneMode =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as unknown as { standalone?: boolean }).standalone === true ||
        document.referrer.includes("android-app://");
      setIsStandalone(isStandaloneMode);
      return isStandaloneMode;
    };

    const alreadyInstalled = checkStandalone();
    if (alreadyInstalled) return;

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIos(isIosDevice);

    // Capture Android / Chrome install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Wait a moment so user isn't spammed right on first load
      setTimeout(() => {
        setShowPromptBanner(true);
      }, 3500);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // On iOS Safari, if not standalone, show prompt after a short delay
    if (isIosDevice && !alreadyInstalled) {
      const timer = setTimeout(() => {
        setShowPromptBanner(true);
      }, 4000);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setShowPromptBanner(false);
      }
      setDeferredPrompt(null);
    } else if (isIos) {
      setShowIosGuide(true);
    }
  };

  const handleDismiss = () => {
    setShowPromptBanner(false);
    setDismissed(true);
  };

  if (isStandalone || dismissed) {
    return null;
  }

  return (
    <>
      {/* Floating Bottom Install Pill */}
      <AnimatePresence>
        {showPromptBanner && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-[80] pointer-events-auto"
          >
            <div
              className="flex items-center gap-3 px-4 py-2.5 rounded-full border border-pink-500/30 text-white shadow-[0_10px_35px_rgba(236,72,153,0.35)] backdrop-blur-xl"
              style={{
                background: "linear-gradient(135deg, rgba(30,14,48,0.92) 0%, rgba(15,10,28,0.96) 100%)",
              }}
            >
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-2 text-xs font-sans font-medium text-pink-200 hover:text-white transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center">
                  <Download className="w-3.5 h-3.5 text-pink-400" />
                </div>
                <span>Install App ♡</span>
              </button>

              <div className="w-px h-4 bg-white/10" />

              <button
                onClick={handleDismiss}
                className="text-neutral-400 hover:text-white transition-colors p-0.5 rounded-full"
                aria-label="Dismiss install banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS Safari "Add to Home Screen" Instructions Modal */}
      <AnimatePresence>
        {showIosGuide && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowIosGuide(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 280, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl p-6 text-center border border-pink-500/30 overflow-hidden shadow-[0_20px_60px_rgba(236,72,153,0.3)]"
              style={{
                background: "linear-gradient(145deg, rgba(25,12,42,0.95) 0%, rgba(12,8,24,0.98) 100%)",
                backdropFilter: "blur(24px)",
              }}
            >
              {/* Close Button */}
              <button
                onClick={() => setShowIosGuide(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Icon */}
              <div className="flex justify-center mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center border border-white/20 shadow-lg">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
              </div>

              {/* Title */}
              <h3 className="font-atelier italic text-2xl text-rose-50 mb-2">
                Install on iPhone
              </h3>
              <p className="text-xs text-neutral-300 font-sans font-light mb-6">
                Add this to your home screen for the full romantic app experience without browser bars:
              </p>

              {/* Step 1 */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-3 text-left">
                <div className="w-8 h-8 rounded-xl bg-pink-500/20 flex items-center justify-center shrink-0">
                  <Share className="w-4 h-4 text-pink-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-white">1. Tap the Share button</p>
                  <p className="text-[11px] text-neutral-400 font-sans">At the bottom of Safari</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-6 text-left">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
                  <PlusSquare className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-white">2. Select &ldquo;Add to Home Screen&rdquo;</p>
                  <p className="text-[11px] text-neutral-400 font-sans">Scroll down in the share sheet</p>
                </div>
              </div>

              {/* Done button */}
              <button
                onClick={() => setShowIosGuide(false)}
                className="w-full py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase text-white"
                style={{
                  background: "linear-gradient(135deg, rgba(236,72,153,0.9), rgba(168,85,247,0.9))",
                  boxShadow: "0 0 20px rgba(236,72,153,0.35)",
                }}
              >
                Got it ♡
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
