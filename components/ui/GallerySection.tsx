"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Maximize2, X, MapPin, Calendar } from "lucide-react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.gallery;

// Artwork generators keyed by style name from config
const artworkMap: Record<string, JSX.Element> = {
  constellation: (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden opacity-80">
      <div className="absolute w-32 h-32 rounded-full bg-violet-500/20 blur-2xl animate-pulse"></div>
      <svg className="w-full h-full p-6 text-accent/30" viewBox="0 0 100 100">
        <circle cx="20" cy="30" r="1.5" className="fill-accent animate-pulse" />
        <circle cx="50" cy="20" r="1" className="fill-white" />
        <circle cx="80" cy="40" r="1.5" className="fill-accent animate-pulse" />
        <circle cx="60" cy="70" r="2" className="fill-accent" />
        <circle cx="30" cy="80" r="1" className="fill-white" />
        <line x1="20" y1="30" x2="50" y2="20" stroke="currentColor" strokeWidth="0.5" />
        <line x1="50" y1="20" x2="80" y2="40" stroke="currentColor" strokeWidth="0.5" />
        <line x1="80" y1="40" x2="60" y2="70" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2" />
        <line x1="60" y1="70" x2="30" y2="80" stroke="currentColor" strokeWidth="0.5" />
      </svg>
    </div>
  ),
  sunset: (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <div className="absolute bottom-4 w-28 h-28 rounded-full bg-gradient-to-t from-accent to-gold opacity-50 blur-lg"></div>
      <div className="absolute bottom-6 w-20 h-20 rounded-full bg-gradient-to-t from-accent to-gold border border-gold/20 shadow-[0_0_30px_rgba(255,92,168,0.3)]"></div>
      <div className="absolute bottom-0 w-full h-[30%] bg-black/40 backdrop-blur-sm"></div>
    </div>
  ),
  waveform: (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <svg className="w-full h-full text-primary/30" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="0.5" className="animate-pulse" />
        <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.5" />
      </svg>
      <div className="absolute w-12 h-12 rounded-full border border-primary/40 bg-[#090B1A] flex items-center justify-center shadow-[0_0_20px_rgba(106,92,255,0.2)]">
        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-primary to-accent opacity-80 animate-pulse"></div>
      </div>
    </div>
  ),
  pulse: (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <div className="absolute w-24 h-24 rounded-full bg-accent/15 blur-2xl"></div>
      <div className="absolute w-32 h-32 rounded-full border border-white/5 animate-ping opacity-25"></div>
      <div className="absolute w-24 h-24 rounded-full border border-accent/20 flex items-center justify-center">
        <div className="absolute w-16 h-16 rounded-full border border-accent/40 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full bg-accent shadow-[0_0_15px_#FF5CA8]"></div>
        </div>
      </div>
    </div>
  ),
};

const gradientMap: Record<string, string> = {
  constellation: "radial-gradient(circle at 50% 50%, #2b1c4e 0%, #0d0822 100%)",
  sunset: "linear-gradient(135deg, #1b0a20 0%, #3a0d20 50%, #4a2310 100%)",
  waveform: "linear-gradient(225deg, #090B1A 0%, #15103a 100%)",
  pulse: "linear-gradient(45deg, #0d0a21 0%, #1c0e3a 100%)",
};

type Memory = (typeof cfg.memories)[number];

export const GallerySection = () => {
  const [activeMemory, setActiveMemory] = useState<Memory | null>(null);

  return (
    <section className="min-h-screen w-full py-32 px-4 relative z-10 pointer-events-auto flex flex-col items-center">
      <div className="max-w-4xl w-full text-center mb-20">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white">{cfg.heading}</h2>
        <p className="text-neutral-400 font-sans font-light max-w-md mx-auto text-sm sm:text-base">{cfg.description}</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl w-full px-4">
        {cfg.memories.map((memory, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="glass-card rounded-2xl border border-white/[0.05] p-4 flex flex-col cursor-pointer group shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:border-white/10 hover:shadow-[0_15px_40px_rgba(0,0,0,0.4)] transition-all duration-300"
            onClick={() => setActiveMemory(memory)}
          >
            <div 
              className="w-full aspect-[4/3] rounded-xl relative overflow-hidden mb-5 border border-white/[0.04]"
              style={{ background: gradientMap[memory.style] || gradientMap.pulse }}
            >
              {artworkMap[memory.style] || artworkMap.pulse}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px] flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20 transform scale-90 group-hover:scale-100 transition-all duration-300">
                  <Maximize2 className="w-4 h-4 text-white" />
                </div>
              </div>
            </div>
            <div className="px-1">
              <h3 className="text-lg font-bold text-white tracking-tight mb-2 group-hover:text-accent transition-colors">{memory.title}</h3>
              {memory.date ? (
                <div className="flex items-center gap-2 text-xs text-neutral-400 font-sans font-light">
                  <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{memory.date}</span>
                </div>
              ) : null}
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {activeMemory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-hidden">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-md cursor-pointer"
              onClick={() => setActiveMemory(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.93, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="bg-[#0c0a1a] border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-3xl max-w-2xl w-full relative z-10 overflow-hidden flex flex-col"
            >
              <button 
                onClick={() => setActiveMemory(null)}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white hover:bg-black/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div 
                className="w-full aspect-video relative border-b border-white/[0.05]"
                style={{ background: gradientMap[activeMemory.style] || gradientMap.pulse }}
              >
                {artworkMap[activeMemory.style] || artworkMap.pulse}
              </div>
              <div className="p-8 sm:p-10 flex flex-col">
                <div className="flex flex-wrap gap-4 items-center mb-4">
                  {activeMemory.date ? (
                    <div className="flex items-center gap-1.5 text-xs text-accent font-sans font-medium px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{activeMemory.date}</span>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-1.5 text-xs text-primary font-sans font-medium px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{activeMemory.location}</span>
                  </div>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-4 font-serif">{activeMemory.title}</h3>
                <p className="text-neutral-300 font-sans font-light leading-relaxed text-sm sm:text-base">{activeMemory.caption}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
