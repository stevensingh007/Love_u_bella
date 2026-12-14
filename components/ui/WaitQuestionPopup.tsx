"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, X, Sparkles, Clock } from "lucide-react";

interface WaitQuestionPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const NO_HINTS = [
  "Are you sure? Think about this carefully... 🥺",
  "Nice try! But \"No\" is not an option 💕",
  "You don't have a choice, bella! 🤭",
  "I will keep moving this button forever!",
  "Stop resisting and say YES! ♡",
];

export const WaitQuestionPopup = ({ isOpen, onClose }: WaitQuestionPopupProps) => {
  const [isAnswered, setIsAnswered] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [noCount, setNoCount] = useState(0);
  const [hearts, setHearts] = useState<{ id: number; x: number; delay: number }[]>([]);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent background scrolling while modal is open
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

  // Reset answer state when popup opens fresh if desired, or keep answered
  useEffect(() => {
    if (!isOpen) {
      setNoPos({ x: 0, y: 0 });
      setNoCount(0);
    }
  }, [isOpen]);

  const handleNoInteraction = () => {
    setNoCount((prev) => prev + 1);
    const randomX = (Math.random() - 0.5) * 160;
    const randomY = (Math.random() - 0.5) * 80;
    setNoPos({ x: randomX, y: randomY });
  };

  const handleYes = () => {
    setIsAnswered(true);
    // Generate floating celebration hearts
    const newHearts = Array.from({ length: 12 }, (_, i) => ({
      id: Date.now() + i,
      x: (Math.random() - 0.5) * 200,
      delay: i * 0.08,
    }));
    setHearts(newHearts);
  };

  const handleClose = () => {
    onClose();
  };

  const currentHint = noCount > 0 ? NO_HINTS[(noCount - 1) % NO_HINTS.length] : "";
  const yesScale = 1 + Math.min(noCount * 0.08, 0.4);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 pointer-events-auto">
          {/* Backdrop with solid dark blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-xl cursor-pointer"
          />

          {/* Glowing Dialog Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 24,
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm sm:max-w-md rounded-3xl p-7 sm:p-9 overflow-hidden border border-pink-500/30 text-center shadow-[0_25px_70px_rgba(236,72,153,0.35)]"
            style={{
              background:
                "linear-gradient(145deg, rgba(24,12,38,0.95) 0%, rgba(12,8,24,0.98) 100%)",
              backdropFilter: "blur(24px)",
            }}
          >
            {/* Background ambient lighting */}
            <div className="absolute -top-16 -left-16 w-40 h-40 rounded-full bg-pink-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-40 h-40 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all active:scale-90"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Floating Heart Particles upon Yes */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {hearts.map((h) => (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 1, y: 150, x: h.x, scale: 0.6 }}
                  animate={{ opacity: 0, y: -180, scale: 1.4 }}
                  transition={{ duration: 1.6, delay: h.delay, ease: "easeOut" }}
                  className="absolute bottom-1/2 left-1/2 -translate-x-1/2"
                >
                  <Heart className="w-5 h-5 text-pink-400 fill-pink-400 drop-shadow-[0_0_8px_rgba(255,92,168,0.8)]" />
                </motion.div>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {!isAnswered ? (
                <motion.div
                  key="question-step"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center"
                >
                  {/* Top Icon Badge */}
                  <div className="relative mb-4">
                    <motion.div
                      animate={{
                        scale: [1, 1.1, 1],
                        boxShadow: [
                          "0 0 15px rgba(236,72,153,0.3)",
                          "0 0 30px rgba(236,72,153,0.6)",
                          "0 0 15px rgba(236,72,153,0.3)",
                        ],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 2.2,
                        ease: "easeInOut",
                      }}
                      className="w-14 h-14 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-purple-600 flex items-center justify-center border border-white/20 shadow-lg"
                    >
                      <Clock className="w-6 h-6 text-white" />
                    </motion.div>
                    <Sparkles className="w-4 h-4 text-pink-300 absolute -top-1 -right-1 animate-pulse" />
                  </div>

                  {/* Header Tag */}
                  <span className="font-atelier tracking-[0.3em] text-[10px] sm:text-[11px] text-pink-300/85 uppercase mb-2">
                    TO MY BELOVED
                  </span>

                  {/* Main Question */}
                  <h3 className="font-atelier italic text-3xl sm:text-4xl text-rose-50 mb-3 drop-shadow-[0_2px_15px_rgba(255,182,193,0.35)] leading-tight">
                    Will you wait?
                  </h3>

                  {/* Gentle Context / Prompt */}
                  <p className="text-xs sm:text-sm text-neutral-300/90 font-sans font-light leading-relaxed max-w-xs mx-auto mb-6">
                    Even across 5,476 km and whatever time it takes... will you wait until the day I can hold you?
                  </p>

                  {/* Buttons Area */}
                  <div className="relative flex items-center justify-center gap-3 sm:gap-4 w-full min-h-[52px]">
                    {/* YES BUTTON */}
                    <motion.button
                      animate={{ scale: yesScale }}
                      whileHover={{ scale: yesScale * 1.05 }}
                      whileTap={{ scale: yesScale * 0.95 }}
                      onClick={handleYes}
                      className="px-6 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 active:scale-95 text-white flex items-center gap-2 cursor-pointer relative z-10"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(236,72,153,0.95), rgba(168,85,247,0.95))",
                        boxShadow: "0 0 25px rgba(236,72,153,0.5)",
                      }}
                    >
                      <Heart className="w-3.5 h-3.5 fill-white text-white" />
                      <span>Always, yes ♡</span>
                    </motion.button>

                    {/* PLAYFUL NO BUTTON */}
                    <motion.button
                      animate={{ x: noPos.x, y: noPos.y }}
                      transition={{ type: "spring", stiffness: 350, damping: 22 }}
                      onMouseEnter={handleNoInteraction}
                      onClick={handleNoInteraction}
                      onTouchStart={handleNoInteraction}
                      className="px-5 py-2.5 rounded-full bg-white/[0.04] border border-white/10 text-neutral-400 font-sans text-xs tracking-wider uppercase hover:text-white hover:border-white/30 transition-colors select-none cursor-pointer"
                    >
                      No
                    </motion.button>
                  </div>

                  {/* Dynamic Playful Hint */}
                  <div className="min-h-[22px] mt-4 flex items-center justify-center">
                    {currentHint && (
                      <motion.p
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[11px] text-pink-300 font-sans font-normal italic"
                      >
                        {currentHint}
                      </motion.p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="answer-success"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 20 }}
                  className="flex flex-col items-center py-2"
                >
                  {/* Glowing Success Heart */}
                  <div className="w-16 h-16 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center mb-4 shadow-[0_0_35px_rgba(236,72,153,0.5)]">
                    <Heart className="w-8 h-8 text-pink-400 fill-pink-400 animate-bounce" />
                  </div>

                  {/* Header */}
                  <span className="font-atelier tracking-[0.25em] text-[10px] sm:text-[11px] text-pink-300 uppercase mb-2">
                    PROMISE KEPT
                  </span>

                  <h3 className="font-atelier italic text-2xl sm:text-3xl text-rose-50 mb-3 drop-shadow-[0_2px_15px_rgba(255,182,193,0.35)]">
                    I knew you would ♡
                  </h3>

                  <p className="text-xs sm:text-sm text-neutral-200/90 font-sans font-light leading-relaxed max-w-xs mx-auto mb-6">
                    Every kilometer and every second apart will vanish the moment I finally get to hold you. I promise it will all be worth it. I love you, Bella 💕
                  </p>

                  <button
                    onClick={handleClose}
                    className="px-7 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 active:scale-95 text-white"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(236,72,153,0.9), rgba(168,85,247,0.9))",
                      boxShadow: "0 0 20px rgba(236,72,153,0.4)",
                    }}
                  >
                    I promise too ♡
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
