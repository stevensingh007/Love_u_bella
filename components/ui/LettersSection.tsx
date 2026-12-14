"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Heart, X } from "lucide-react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.letters;
const senderName = siteConfig.people.sender.name;

export const LettersSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md cursor-pointer" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              transition={{ type: "spring", damping: 22, stiffness: 200 }}
              className="bg-[#FDFBF7] shadow-[0_25px_60px_rgba(0,0,0,0.8)] border border-[#eae6db] rounded-3xl max-w-xl w-full relative z-10 overflow-hidden flex flex-col p-8 sm:p-12 text-[#2a2723]"
            >
              <button onClick={() => setIsOpen(false)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-500 hover:text-neutral-800 transition-colors">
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
        )}
      </AnimatePresence>
    </section>
  );
};
