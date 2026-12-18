"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Maximize2, X, MapPin, Calendar } from "lucide-react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.gallery;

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
            <div className="w-full aspect-[4/3] rounded-xl relative overflow-hidden mb-5 border border-white/[0.04] bg-[#090B1A]">
              <img
                src={memory.image}
                alt={memory.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px] flex items-center justify-center">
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
              <div className="w-full aspect-video relative border-b border-white/[0.05] bg-[#090B1A] overflow-hidden">
                <img
                  src={activeMemory.image}
                  alt={activeMemory.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0a1a] via-transparent to-transparent pointer-events-none opacity-60" />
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
