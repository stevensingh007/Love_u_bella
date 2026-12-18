"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, X, Sparkles } from "lucide-react";

interface EndScrollPopupProps {
  message?: string;
}

export const EndScrollPopup = ({
  message = "I have no reason to give up on you even if you show me the worst part of yourself I'll still love you 💕",
}: EndScrollPopupProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasDismissed, setHasDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (hasDismissed || isOpen) return;

    const LINGER_DELAY_MS = 2500;
    const BOTTOM_THRESHOLD_PX = 80;
    let lingerTimer: ReturnType<typeof setTimeout> | null = null;
    let isIntersecting = false;

    const isNearBottom = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const currentScroll = window.innerHeight + window.scrollY;
      return currentScroll >= scrollHeight - BOTTOM_THRESHOLD_PX;
    };

    const clearLingerTimer = () => {
      if (lingerTimer !== null) {
        clearTimeout(lingerTimer);
        lingerTimer = null;
      }
    };

    const scheduleOpen = () => {
      if (lingerTimer !== null) return;
      lingerTimer = setTimeout(() => {
        lingerTimer = null;
        if (!hasDismissed && (isNearBottom() || isIntersecting)) {
          setIsOpen(true);
        }
      }, LINGER_DELAY_MS);
    };

    const syncBottomState = () => {
      if (isNearBottom() || isIntersecting) {
        scheduleOpen();
      } else {
        clearLingerTimer();
      }
    };

    // Use IntersectionObserver on the bottom sentinel
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        isIntersecting = Boolean(entry?.isIntersecting);
        syncBottomState();
      },
      {
        root: null,
        threshold: 0.1,
      }
    );

    const el = endRef.current;
    if (el) observer.observe(el);

    // Fallback scroll listener just in case Lenis virtualizes
    const handleScroll = () => {
      syncBottomState();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      clearLingerTimer();
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [hasDismissed, isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    setHasDismissed(true);
  };

  return (
    <>
      {/* Sentinel element placed at the absolute end of the page */}
      <div ref={endRef} className="w-full h-4 pointer-events-none opacity-0" aria-hidden="true" />

      {/* Pop-up Modal portalled to document.body */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-auto">
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={handleClose}
                  className="absolute inset-0 bg-black/85 backdrop-blur-xl cursor-pointer"
                />

            {/* Glowing Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 20 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 24,
              }}
              className="relative max-w-lg w-full rounded-3xl p-8 sm:p-10 overflow-hidden border border-pink-500/30 text-center shadow-[0_25px_70px_rgba(236,72,153,0.35)]"
              style={{
                background:
                  "linear-gradient(135deg, rgba(25,12,38,0.92) 0%, rgba(13,9,26,0.96) 100%)",
                backdropFilter: "blur(24px)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Background ambient radial glows */}
              <div className="absolute -top-20 -left-20 w-48 h-48 rounded-full bg-pink-500/20 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all active:scale-90"
                aria-label="Close message"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Top animated heart badge */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <motion.div
                    animate={{
                      scale: [1, 1.15, 1],
                      boxShadow: [
                        "0 0 20px rgba(236,72,153,0.4)",
                        "0 0 35px rgba(236,72,153,0.7)",
                        "0 0 20px rgba(236,72,153,0.4)",
                      ],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.2,
                      ease: "easeInOut",
                    }}
                    className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-purple-500 flex items-center justify-center border border-white/20"
                  >
                    <Heart className="w-8 h-8 text-white fill-white" />
                  </motion.div>
                  <Sparkles className="w-4 h-4 text-pink-300 absolute -top-1 -right-1 animate-pulse" />
                </div>
              </div>

              {/* Subtitle in Atelier Femme */}
              <p className="font-atelier tracking-[0.35em] text-xs sm:text-sm text-pink-300/90 uppercase mb-4">
                TO MY BELOVED
              </p>

              {/* Main Emotional Message in Atelier Femme Italic */}
              <h3 className="font-atelier italic font-normal text-3xl sm:text-4xl lg:text-[40px] leading-[1.35] tracking-wide text-rose-50/95 mb-8 drop-shadow-[0_2px_20px_rgba(255,182,193,0.35)]">
                &ldquo;{message}&rdquo;
              </h3>

              {/* Action Button */}
              <div className="flex justify-center mt-2">
                <button
                  onClick={handleClose}
                  className="px-8 py-3 rounded-full text-xs font-medium tracking-widest uppercase transition-all duration-300 active:scale-95 text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(236,72,153,0.9), rgba(168,85,247,0.9))",
                    boxShadow: "0 0 25px rgba(236,72,153,0.45)",
                  }}
                >
                  Forever With You ♡
                </button>
              </div>
            </motion.div>
          </div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
