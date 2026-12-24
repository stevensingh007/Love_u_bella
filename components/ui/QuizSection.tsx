"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Heart, Sparkles } from "lucide-react";
import { siteConfig } from "@/lib/config";
import { trackEvent } from "@/components/analytics/ActivityTracker";

const cfg = siteConfig.quiz;

export const QuizSection = () => {
  const [noClickCount, setNoClickCount] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [isAnsweredYes, setIsAnsweredYes] = useState(false);

  // Dynamic runaway dodge logic on hover or click
  const handleNoInteraction = () => {
    setNoClickCount((prev) => prev + 1);
    trackEvent("quiz_no_click");
    
    // Pick a new random offset within card bounds so it runs away but stays on-screen
    const randomX = (Math.random() - 0.5) * 220;
    const randomY = (Math.random() - 0.5) * 100;
    setNoPos({ x: randomX, y: randomY });
  };

  // Scaling factor for YES button (grows as NO is attempted)
  const yesScale = 1 + Math.min(noClickCount * 0.1, 0.8);

  // Dynamic hint subtext below buttons
  const hintIndex = Math.min(noClickCount, cfg.noHints.length - 1);
  const currentHint = cfg.noHints[hintIndex];

  return (
    <section className="min-h-screen w-full py-32 px-4 relative z-10 pointer-events-auto flex flex-col items-center justify-center">
      {/* Background ambient glow */}
      <div className="absolute w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Top Section Badge */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="flex items-center gap-2 mb-6"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-gold"></span>
        <span className="text-[11px] font-mono tracking-[0.25em] text-gold/80 uppercase">
          {cfg.sectionBadge}
        </span>
      </motion.div>

      {/* Main Heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-2xl mb-6"
      >
        <h2 className="text-4xl sm:text-6xl font-bold tracking-tight text-white mb-2 font-serif">
          {cfg.titleLine1}
        </h2>
        <h3 className="text-4xl sm:text-6xl font-serif italic text-accent glow-text">
          {cfg.titleLine2}
        </h3>
      </motion.div>

      {/* Description Subtext */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="text-neutral-400 font-sans font-light text-center max-w-lg text-sm sm:text-base leading-relaxed mb-12"
      >
        {cfg.description}
      </motion.p>

      {/* Quiz Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="glass-card w-full max-w-xl rounded-3xl border border-white/[0.08] p-8 sm:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative overflow-hidden flex flex-col items-center text-center bg-[#0d0a1c]/80 backdrop-blur-xl"
      >
        <AnimatePresence mode="wait">
          {!isAnsweredYes ? (
            <motion.div
              key="quiz-active"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full flex flex-col items-center"
            >
              {/* Question Text */}
              <h4 className="text-xl sm:text-2xl font-serif italic text-neutral-200 mb-10 max-w-md leading-snug">
                &ldquo;{cfg.question}&rdquo;
              </h4>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mb-8 relative min-h-[80px] w-full">
                {/* YES, OBVIOUSLY Button */}
                <motion.button
                  animate={{ scale: yesScale }}
                  whileHover={{ scale: yesScale * 1.05 }}
                  whileTap={{ scale: yesScale * 0.95 }}
                  onClick={() => {
                    trackEvent("quiz_yes_click");
                    setIsAnsweredYes(true);
                  }}
                  className="px-8 py-3.5 rounded-full bg-[#1b1033] border border-accent/40 text-white font-sans text-xs tracking-[0.15em] uppercase font-semibold hover:border-accent hover:shadow-[0_0_25px_rgba(255,92,168,0.4)] transition-colors duration-300 relative z-20"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-accent fill-accent" />
                    {cfg.yesButtonText}
                  </span>
                </motion.button>

                {/* NO Button (Runs away on hover or click, stays clear and visible) */}
                <motion.button
                  animate={{ x: noPos.x, y: noPos.y }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  onMouseEnter={handleNoInteraction}
                  onClick={handleNoInteraction}
                  className="px-6 py-3.5 rounded-full bg-white/[0.03] border border-white/10 text-neutral-400 font-sans text-xs tracking-[0.15em] uppercase hover:text-white hover:border-white/30 transition-colors cursor-pointer select-none"
                >
                  {cfg.noButtonText}
                </motion.button>
              </div>

              {/* Dynamic Subtext Hint */}
              <p className="text-xs text-neutral-500 font-sans font-light animate-pulse min-h-[20px]">
                {currentHint}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="quiz-success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="w-full flex flex-col items-center py-6"
            >
              <div className="w-16 h-16 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(255,92,168,0.4)]">
                <Heart className="w-8 h-8 text-accent fill-accent animate-bounce" />
              </div>

              <h4 className="text-3xl sm:text-4xl font-bold font-serif text-white mb-3 glow-text">
                {cfg.successTitle}
              </h4>
              
              <p className="text-neutral-300 font-sans font-light text-sm sm:text-base max-w-md leading-relaxed mb-6">
                {cfg.successMessage}
              </p>

              <div className="flex items-center gap-2 text-xs text-gold font-mono uppercase tracking-widest bg-gold/10 px-4 py-1.5 rounded-full border border-gold/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Verdict: 100% Match Confirmed</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};
