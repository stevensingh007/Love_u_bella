"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Heart, Sparkles, X } from "lucide-react";
import { HeroSection } from "./HeroSection";
import { TimelineSection } from "./TimelineSection";
import { GallerySection } from "./GallerySection";
import { MomentsSection } from "./MomentsSection";
import { ObsessionSection } from "./ObsessionSection";
import { LettersSection } from "./LettersSection";
import { ReasonsSection } from "./ReasonsSection";
import { DistanceSection } from "./DistanceSection";
import { QuizSection } from "./QuizSection";
import { PlaylistSection } from "./PlaylistSection";
import { BucketListSection } from "./BucketListSection";
import { EndScrollPopup } from "./EndScrollPopup";
import { MagicHeartSparkles } from "./MagicHeartSparkles";
import { ScrollProgressBar } from "./ScrollProgressBar";
import { FloatingMusicPlayer } from "./FloatingMusicPlayer";
import { siteConfig } from "@/lib/config";

export const Overlay = () => {
  const [showSecret, setShowSecret] = useState(false);
  const [secretSource, setSecretSource] = useState<"footer" | "eyes">("footer");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const params = new URLSearchParams(window.location.search);
    if (params.get("secret")?.toLowerCase() === "eyes") {
      setSecretSource("eyes");
      const timer = setTimeout(() => {
        window.dispatchEvent(new CustomEvent("love:heart-burst"));
        setShowSecret(true);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!showSecret) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSecret(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showSecret]);

  const handleSecretClick = () => {
    setSecretSource("footer");
    window.dispatchEvent(new CustomEvent("love:heart-burst"));
    setShowSecret((prev) => !prev);
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full flex flex-col pointer-events-none">
      {/* Top Reading Progress Bar */}
      <ScrollProgressBar />

      {/* Interactive Floating Magic Hearts Sparkles Canvas */}
      <MagicHeartSparkles />

      {/* Floating Romantic Music Player */}
      <FloatingMusicPlayer />
      <HeroSection />
      <QuizSection />
      <TimelineSection />
      <GallerySection />
      <MomentsSection />
      <ObsessionSection />
      <LettersSection />
      <ReasonsSection />
      <DistanceSection />
      <PlaylistSection />
      <BucketListSection />
      
      {/* Sleek Centralized Footer */}
      <footer className="w-full py-12 px-4 flex flex-col items-center justify-center border-t border-white/[0.03] bg-black/40 backdrop-blur-md pointer-events-auto relative">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={handleSecretClick}
            aria-label="Secret note"
            title="A little secret"
            className="group relative p-2 rounded-full border border-white/10 bg-white/[0.03] text-accent/80 hover:text-accent hover:border-accent/40 hover:bg-accent/10 transition-all active:scale-95 shadow-[0_0_16px_rgba(255,92,168,0.2)] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 transition-transform group-hover:rotate-12" />
          </button>

          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03] text-[11px] tracking-wider uppercase text-neutral-300 hover:text-white hover:border-white/25 hover:bg-white/[0.07] transition-all active:scale-95 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Back to top</span>
          </button>
        </div>

        <p className="text-xs tracking-wider text-neutral-400 uppercase font-sans font-light text-center">
          {siteConfig.footer.message}
        </p>
        {siteConfig.footer.showCredit && (
          <p className="text-[10px] text-neutral-600 mt-2 font-sans font-light text-center">
            Made with Antigravity • Connected Always
          </p>
        )}
      </footer>

      {/* Secret Easter Egg Modal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {showSecret && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setShowSecret(false)}
                className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 pointer-events-auto"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 8 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-w-sm w-full rounded-3xl border border-accent/25 bg-[#0c0d1a]/95 p-6 text-center shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
                >
                  <button
                    type="button"
                    onClick={() => setShowSecret(false)}
                    aria-label="Close secret message"
                    className="absolute top-3.5 right-3.5 p-1.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors active:scale-95 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="mx-auto mb-3 w-11 h-11 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center text-accent shadow-[0_0_24px_rgba(255,92,168,0.3)]">
                    <Heart className="w-5 h-5 fill-accent" />
                  </div>

                  <p className="text-[10px] uppercase tracking-[0.2em] text-accent/80 mb-2">
                    {secretSource === "eyes" ? "Secret link unlocked" : "You found a secret"}
                  </p>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {secretSource === "eyes"
                      ? "The most beautiful eyes 👀"
                      : "P.S. Still choosing you."}
                  </h3>
                  <p className="text-sm text-neutral-300 font-light leading-relaxed mb-5">
                    {secretSource === "eyes"
                      ? "I could get lost in your eyes forever. Out of every place in the world, looking at you is still my favorite view."
                      : "Out of every place in the world and every timeline we could have lived in, I'm endlessly grateful it brought me to you."}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent("love:heart-burst"));
                      setShowSecret(false);
                    }}
                    className="px-5 py-2 rounded-full bg-accent/90 hover:bg-accent text-white text-xs font-medium tracking-wide transition-all active:scale-95 cursor-pointer"
                  >
                    Send more hearts ♡
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
      
      {/* End of scroll romantic pop-up modal */}
      <EndScrollPopup />
    </div>
  );
};
