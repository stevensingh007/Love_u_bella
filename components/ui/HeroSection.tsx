"use client";

import { motion } from "framer-motion";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.hero;
const people = siteConfig.people;

export const HeroSection = () => {
  return (
    <section className="h-[140vh] w-full flex flex-col items-center justify-start pt-[25vh] px-4 relative">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1 }}
        className="pointer-events-auto mb-8"
      >
        <div className="px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-md flex items-center gap-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
          </span>
          <span className="text-[10px] tracking-[0.2em] font-semibold uppercase text-neutral-300">
            {people.sender.city}
          </span>
          <span className="text-[9px] text-neutral-500 font-light">{cfg.badgeLabel}</span>
          <span className="text-[10px] tracking-[0.2em] font-semibold uppercase text-neutral-300">
            {people.receiver.city}
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, delay: 1.5 }}
        className="text-center max-w-3xl"
      >
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-4">
          <span className="block text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70">
            {cfg.titleLine1}
          </span>
          <span className="font-handwriting text-5xl sm:text-7xl md:text-8xl text-accent block mt-4 glow-text leading-tight">
            {cfg.titleLine2}
          </span>
        </h1>
        <p className="text-neutral-400 font-sans text-base sm:text-lg md:text-xl font-light max-w-xl mx-auto leading-relaxed mt-6">
          {cfg.subtitle}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2.5 }}
        className="mt-[15vh] pointer-events-auto flex flex-col items-center gap-3 cursor-pointer"
        onClick={() => {
          window.scrollTo({ top: window.innerHeight * 0.9, behavior: "smooth" });
        }}
        whileHover={{ y: 5 }}
      >
        <span className="text-[10px] tracking-[0.3em] font-medium uppercase text-neutral-500">
          {cfg.scrollLabel}
        </span>
        <div className="w-[18px] h-[30px] rounded-full border border-neutral-600 flex justify-center p-[4px]">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-[3px] h-[5px] rounded-full bg-accent"
          />
        </div>
      </motion.div>
    </section>
  );
};
