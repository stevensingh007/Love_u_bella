"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Heart, X } from "lucide-react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.letters;
const senderName = siteConfig.people.sender.name;

// Delicate glowing exotic purple lily SVG
const PurpleLily = ({
  id,
  size = 96,
  delay = 0,
  rotate = 0,
}: {
  id: string;
  size?: number;
  delay?: number;
  rotate?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.25, rotate: rotate - 18 }}
    animate={{ opacity: 1, scale: 1, rotate }}
    exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.2 } }}
    transition={{ type: "spring", stiffness: 130, damping: 16, delay }}
    className="relative pointer-events-none select-none"
    style={{ width: size, height: size }}
  >
    {/* Soft exotic purple halo */}
    <div
      className="absolute inset-1 rounded-full blur-xl opacity-55"
      style={{
        background:
          "radial-gradient(circle, rgba(192,132,252,0.55) 0%, rgba(147,51,234,0.22) 55%, transparent 75%)",
      }}
    />
    <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible drop-shadow-[0_0_12px_rgba(192,132,252,0.55)]">
      <defs>
        <radialGradient id={`lily-outer-${id}`} cx="50%" cy="65%" r="65%">
          <stop offset="0%" stopColor="#f5d0fe" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#c084fc" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#6b21a8" stopOpacity="0.75" />
        </radialGradient>
        <radialGradient id={`lily-inner-${id}`} cx="50%" cy="60%" r="60%">
          <stop offset="0%" stopColor="#fae8ff" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#e879f9" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#7e22ce" stopOpacity="0.7" />
        </radialGradient>
      </defs>

      {/* Outer 3 pointed lily petals */}
      {[0, 120, 240].map((angle) => (
        <motion.g
          key={`outer-${angle}`}
          transform={`rotate(${angle} 60 60)`}
          initial={{ scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.7, delay: delay + 0.08, ease: "easeOut" }}
          style={{ transformOrigin: "60px 60px" }}
        >
          <path
            d="M60 60 C46 42, 47 20, 60 8 C73 20, 74 42, 60 60 Z"
            fill={`url(#lily-outer-${id})`}
            stroke="rgba(245,208,254,0.5)"
            strokeWidth="0.7"
          />
          <path
            d="M60 56 L60 16"
            stroke="rgba(250,232,255,0.45)"
            strokeWidth="0.6"
            strokeDasharray="2 2"
          />
        </motion.g>
      ))}

      {/* Inner 3 offset lily petals */}
      {[60, 180, 300].map((angle) => (
        <motion.g
          key={`inner-${angle}`}
          transform={`rotate(${angle} 60 60)`}
          initial={{ scale: 0.35 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.75, delay: delay + 0.16, ease: "easeOut" }}
          style={{ transformOrigin: "60px 60px" }}
        >
          <path
            d="M60 60 C48 44, 49 24, 60 13 C71 24, 72 44, 60 60 Z"
            fill={`url(#lily-inner-${id})`}
            stroke="rgba(240,171,252,0.55)"
            strokeWidth="0.7"
          />
        </motion.g>
      ))}

      {/* Glowing stamens */}
      {[20, 90, 160, 230, 300].map((angle) => (
        <g key={`stamen-${angle}`} transform={`rotate(${angle} 60 60)`}>
          <line x1="60" y1="60" x2="60" y2="43" stroke="#f5d0fe" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="60" cy="42" r="2" fill="#fde68a" />
        </g>
      ))}
      <circle cx="60" cy="60" r="4" fill="#f0abfc" />
    </svg>
  </motion.div>
);

// Delicate glowing exotic purple rose SVG
const PurpleRose = ({
  id,
  size = 84,
  delay = 0,
  rotate = 0,
}: {
  id: string;
  size?: number;
  delay?: number;
  rotate?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.2, rotate: rotate + 20 }}
    animate={{ opacity: 1, scale: 1, rotate }}
    exit={{ opacity: 0, scale: 0.35, transition: { duration: 0.2 } }}
    transition={{ type: "spring", stiffness: 120, damping: 15, delay }}
    className="relative pointer-events-none select-none"
    style={{ width: size, height: size }}
  >
    <div
      className="absolute inset-1 rounded-full blur-xl opacity-55"
      style={{
        background:
          "radial-gradient(circle, rgba(217,70,239,0.5) 0%, rgba(126,34,206,0.22) 55%, transparent 75%)",
      }}
    />
    <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible drop-shadow-[0_0_12px_rgba(217,70,239,0.5)]">
      <defs>
        <radialGradient id={`rose-outer-${id}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#d946ef" stopOpacity="0.9" />
          <stop offset="65%" stopColor="#9333ea" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.85" />
        </radialGradient>
        <radialGradient id={`rose-mid-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0abfc" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#a855f7" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#6b21a8" stopOpacity="0.8" />
        </radialGradient>
      </defs>

      {/* Outer rose petals */}
      {[0, 72, 144, 216, 288].map((angle) => (
        <motion.path
          key={`r-outer-${angle}`}
          transform={`rotate(${angle} 60 60)`}
          d="M60 60 C34 45, 36 16, 60 14 C84 16, 86 45, 60 60 Z"
          fill={`url(#rose-outer-${id})`}
          stroke="rgba(245,208,254,0.38)"
          strokeWidth="0.7"
          initial={{ scale: 0.45 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.7, delay: delay + 0.1, ease: "easeOut" }}
          style={{ transformOrigin: "60px 60px" }}
        />
      ))}

      {/* Inner layered rose petals */}
      {[36, 108, 180, 252, 324].map((angle) => (
        <motion.path
          key={`r-mid-${angle}`}
          transform={`rotate(${angle} 60 60)`}
          d="M60 60 C42 49, 44 27, 60 25 C76 27, 78 49, 60 60 Z"
          fill={`url(#rose-mid-${id})`}
          stroke="rgba(250,232,255,0.45)"
          strokeWidth="0.65"
          initial={{ scale: 0.35 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.75, delay: delay + 0.18, ease: "easeOut" }}
          style={{ transformOrigin: "60px 60px" }}
        />
      ))}

      {/* Swirled rose center */}
      <circle cx="60" cy="60" r="14" fill="#c084fc" stroke="rgba(250,232,255,0.55)" strokeWidth="0.7" />
      <path
        d="M54 60 C54 53, 66 53, 66 60 C66 65, 58 66, 58 61 C58 58, 62 58, 62 60"
        fill="none"
        stroke="#fae8ff"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  </motion.div>
);

export const LettersSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <section className="min-h-screen w-full py-32 px-4 relative z-10 pointer-events-auto flex flex-col items-center justify-center">
      <div className="max-w-4xl w-full text-center mb-20">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white">{cfg.heading}</h2>
        <p className="text-neutral-400 font-sans font-light max-w-md mx-auto text-sm sm:text-base">{cfg.description}</p>
      </div>

      <div className="relative perspective-[1000px] h-80 flex items-center justify-center">
        <motion.div
          whileHover={{ y: -8 }}
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
          onClick={() => setIsOpen(true)}
          className="relative w-80 h-52 cursor-pointer transition-shadow"
          style={{ filter: "drop-shadow(0 15px 35px rgba(0, 0, 0, 0.4))" }}
        >
          <div className="absolute inset-0 bg-[#20163a] rounded-2xl border border-white/[0.06] overflow-hidden">
            <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(#FF5CA8 0.5px, transparent 0.5px)", backgroundSize: "12px 12px" }} />
          </div>
          <motion.div
            animate={{ y: isHovered ? -35 : 0, scale: isHovered ? 0.97 : 0.95 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="absolute top-4 left-6 right-6 bottom-4 bg-[#FDFBF7] rounded-xl shadow-inner p-4 flex flex-col justify-start overflow-hidden border border-[#eae6db]"
          >
            <div className="w-1/2 h-2.5 bg-neutral-200 rounded-full mb-3"></div>
            <div className="w-full h-1.5 bg-neutral-100 rounded-full mb-2"></div>
            <div className="w-full h-1.5 bg-neutral-100 rounded-full mb-2"></div>
            <div className="w-3/4 h-1.5 bg-neutral-100 rounded-full"></div>
          </motion.div>
          <div className="absolute inset-0 z-10 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polygon points="0,0 48,50 0,100" fill="#291d4a" strokeWidth="0.5" />
              <polygon points="100,0 52,50 100,100" fill="#291d4a" strokeWidth="0.5" />
              <polygon points="0,100 50,47 100,100" fill="#312258" strokeWidth="0.5" />
            </svg>
          </div>
          <motion.div animate={{ rotateX: isHovered ? 25 : 0 }} className="absolute top-0 left-0 right-0 h-1/2 origin-top z-20">
            <svg className="w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
              <polygon points="0,0 50,50 100,0" fill="#3a2b6b" strokeWidth="0.5" />
            </svg>
          </motion.div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/3 z-30 w-10 h-10 rounded-full bg-[#FF5CA8] flex items-center justify-center shadow-[0_0_15px_rgba(255,92,168,0.5)] border border-[#ff7bb7]">
            <Heart className="w-5 h-5 text-white fill-white animate-pulse" />
          </div>
        </motion.div>
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 overflow-y-auto py-8">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="fixed inset-0 bg-black/88 cursor-pointer"
                  onClick={() => setIsOpen(false)}
                />

                {/* Wrapper framing the letter with blooming exotic purple lilies & roses */}
                <div className="relative z-10 max-w-xl w-full flex items-center justify-center">
                  {/* Left-side blooming flowers (desktop/tablet) */}
                  <div className="hidden sm:flex flex-col items-end gap-4 absolute -left-24 md:-left-28 top-6 bottom-6 justify-between pointer-events-none">
                    <PurpleLily id="l1" size={96} delay={0.12} rotate={-16} />
                    <PurpleRose id="l2" size={78} delay={0.26} rotate={12} />
                    <PurpleLily id="l3" size={72} delay={0.4} rotate={-24} />
                  </div>

                  {/* Right-side blooming flowers (desktop/tablet) */}
                  <div className="hidden sm:flex flex-col items-start gap-4 absolute -right-24 md:-right-28 top-6 bottom-6 justify-between pointer-events-none">
                    <PurpleRose id="r1" size={90} delay={0.16} rotate={18} />
                    <PurpleLily id="r2" size={86} delay={0.3} rotate={-12} />
                    <PurpleRose id="r3" size={70} delay={0.44} rotate={24} />
                  </div>

                  {/* Corner accent blossoms (visible on mobile & subtle on desktop) */}
                  <div className="sm:hidden absolute -top-9 -left-4 z-20 pointer-events-none">
                    <PurpleLily id="m1" size={74} delay={0.14} rotate={-18} />
                  </div>
                  <div className="sm:hidden absolute -top-8 -right-3 z-20 pointer-events-none">
                    <PurpleRose id="m2" size={68} delay={0.22} rotate={16} />
                  </div>
                  <div className="sm:hidden absolute -bottom-9 -left-3 z-20 pointer-events-none">
                    <PurpleRose id="m3" size={66} delay={0.3} rotate={-14} />
                  </div>
                  <div className="sm:hidden absolute -bottom-9 -right-4 z-20 pointer-events-none">
                    <PurpleLily id="m4" size={72} delay={0.36} rotate={20} />
                  </div>

                  {/* Letter Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 30, scale: 0.95 }}
                    transition={{ type: "spring", damping: 22, stiffness: 200 }}
                    className="bg-[#FDFBF7] shadow-[0_25px_60px_rgba(0,0,0,0.8)] border border-[#eae6db] rounded-3xl w-full relative z-10 overflow-hidden flex flex-col p-8 sm:p-12 text-[#2a2723]"
                  >
                    <button
                      onClick={() => setIsOpen(false)}
                      aria-label="Close letter"
                      className="absolute top-5 right-5 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-500 hover:text-neutral-800 transition-colors active:scale-95 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-neutral-200/60">
                      <span className="text-xs uppercase tracking-[0.2em] font-semibold text-neutral-400 font-sans">{cfg.letter.headerLabel}</span>
                      <span className="text-xs text-neutral-400 font-sans">{cfg.letter.number}</span>
                    </div>
                    <div className="handwriting text-2xl sm:text-3xl leading-relaxed text-[#35302b] flex-1">
                      <p className="mb-6 font-semibold">{cfg.letter.greeting}</p>
                      {cfg.letter.paragraphs.map((paragraph, i) => (
                        <p key={i} className="mb-6">{paragraph}</p>
                      ))}
                      <div className="mt-12 flex justify-between items-end">
                        <div className="w-12 h-12 rounded-full bg-[#FF5CA8]/10 border border-[#FF5CA8]/30 flex items-center justify-center opacity-80">
                          <Heart className="w-6 h-6 text-[#FF5CA8] fill-[#FF5CA8]" />
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-sans uppercase tracking-widest text-neutral-400 mb-1">{cfg.letter.closing}</p>
                          <p className="font-semibold text-3xl font-handwriting">{senderName}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
