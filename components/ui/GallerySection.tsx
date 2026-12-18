"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Maximize2, X, MapPin, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.gallery;

// ─── Image with dark shimmer placeholder & smooth fade-in ─────
const FadeImage = ({
  src,
  alt,
  className = "",
  loading,
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}) => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setLoaded(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-white/[0.04] animate-pulse pointer-events-none"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-[opacity,transform] duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
};

export const GallerySection = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const activeMemory = activeIndex !== null ? cfg.memories[activeIndex] : null;
  const total: number = cfg.memories.length;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + total) % total));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % total));
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") setActiveIndex(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, total]);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIndex]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX.current;
    const dy = touch.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) handlePrev();
      else handleNext();
    }
  };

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
            onClick={() => setActiveIndex(i)}
          >
            <div className="w-full aspect-[4/3] rounded-xl relative overflow-hidden mb-5 border border-white/[0.04] bg-[#090B1A]">
              <FadeImage
                src={memory.image}
                alt={memory.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105"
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
        {activeMemory && activeIndex !== null && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-md cursor-pointer"
              onClick={() => setActiveIndex(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.93, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="bg-[#0c0a1a] border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-3xl max-w-2xl w-full relative z-10 overflow-hidden flex flex-col"
            >
              {/* Counter badge */}
              <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black/50 border border-white/10 text-[11px] font-mono text-neutral-300">
                {activeIndex + 1} / {total}
              </div>
              <button 
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white hover:bg-black/60 transition-[color,background-color,transform] duration-150 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-full aspect-video relative border-b border-white/[0.05] bg-[#090B1A] overflow-hidden">
                {total > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrev();
                      }}
                      aria-label="Previous memory"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 flex items-center justify-center text-white/80 hover:text-white transition-[color,background-color,transform] duration-150 active:scale-95 shadow-lg"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNext();
                      }}
                      aria-label="Next memory"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 flex items-center justify-center text-white/80 hover:text-white transition-[color,background-color,transform] duration-150 active:scale-95 shadow-lg"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
                <FadeImage
                  key={activeMemory.image}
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
