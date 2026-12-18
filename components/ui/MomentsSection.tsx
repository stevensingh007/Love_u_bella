"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Camera, Film, Play, Maximize2, X, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.moments;

interface MomentItem {
  id: string;
  type: string;
  title: string;
  date: string;
  src: string;
  caption: string;
  tag?: string;
}

// ─── Image with dark shimmer placeholder & smooth fade-in ─────
const FadeImage = ({
  src,
  alt,
  className = "",
  onError,
}: {
  src: string;
  alt: string;
  className?: string;
  onError?: () => void;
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
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(true);
          onError?.();
        }}
        className={`${className} transition-[opacity,transform] duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
};

// ─── Video Thumbnail (Viewport-Aware Smooth Motion) ────────────
const VideoThumbnail = ({ src, pauseAll }: { src: string; pauseAll: boolean }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const [inView, setInView] = useState(false);

  const tryPlay = () => {
    const v = videoRef.current;
    if (!v || hasError || pauseAll) return;
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    if (v.paused) {
      v.play().catch(() => {});
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05, rootMargin: "200px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || hasError) return;
    if (inView && !pauseAll) {
      tryPlay();
    } else {
      v.pause();
    }
  }, [inView, pauseAll, hasError]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative flex items-center justify-center bg-gradient-to-tr from-[#120a26] via-[#1a0e38] to-[#0c081a] overflow-hidden"
    >
      {!hasError ? (
        <video
          ref={videoRef}
          src={src}
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
          onLoadedData={() => {
            if (inView && !pauseAll) tryPlay();
          }}
          onCanPlay={() => {
            if (inView && !pauseAll) tryPlay();
          }}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover opacity-90 group-hover:scale-105 group-hover:opacity-100 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
          <Film className="w-8 h-8 text-accent/60 mb-2" />
          <span className="text-[10px] text-neutral-400 font-mono">Video preview unavailable</span>
        </div>
      )}

      {/* Play Badge Icon */}
      <div className="absolute w-12 h-12 rounded-full bg-black/60 border border-white/20 backdrop-blur-md flex items-center justify-center group-hover:scale-110 group-hover:bg-accent group-hover:border-accent transition-all duration-300 shadow-lg pointer-events-none">
        <Play className="w-5 h-5 text-white fill-white ml-0.5" />
      </div>
    </div>
  );
};

export const MomentsSection = () => {
  const [activeFilter, setActiveFilter] = useState<"all" | "photo" | "video">("all");
  const [selectedItem, setSelectedItem] = useState<MomentItem | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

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
      if (dx > 0) handlePrevItem();
      else handleNextItem();
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selectedItem) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedItem]);

  const filteredItems = cfg.items.filter((item) => {
    if (activeFilter === "all") return true;
    return item.type === activeFilter;
  });

  const handleImageError = (id: string) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  };

  const currentIndex = selectedItem
    ? filteredItems.findIndex((it) => it.id === selectedItem.id)
    : -1;

  const handlePrevItem = () => {
    if (currentIndex > 0) {
      setSelectedItem(filteredItems[currentIndex - 1]);
    } else {
      setSelectedItem(filteredItems[filteredItems.length - 1]);
    }
  };

  const handleNextItem = () => {
    if (currentIndex < filteredItems.length - 1) {
      setSelectedItem(filteredItems[currentIndex + 1]);
    } else {
      setSelectedItem(filteredItems[0]);
    }
  };

  useEffect(() => {
    if (!selectedItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrevItem();
      if (e.key === "ArrowRight") handleNextItem();
      if (e.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selectedItem, filteredItems, currentIndex]);

  return (
    <section className="min-h-screen w-full py-32 px-4 relative z-10 pointer-events-auto flex flex-col items-center">
      {/* Background ambient lighting */}
      <div className="absolute w-[600px] h-[600px] bg-accent/5 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Top Badge */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="flex items-center gap-2 mb-4"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
        <span className="text-[11px] font-mono tracking-[0.25em] text-accent/90 uppercase">
          {cfg.badge}
        </span>
      </motion.div>

      {/* Main Heading */}
      <div className="max-w-4xl w-full text-center mb-8">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white font-serif">
          {cfg.heading}
        </h2>
        <p className="text-neutral-400 font-sans font-light max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
          {cfg.description}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-14 bg-white/[0.03] border border-white/[0.08] p-1.5 rounded-full backdrop-blur-md">
        <button
          onClick={() => setActiveFilter("all")}
          className={`px-5 py-2 rounded-full text-xs font-medium tracking-wider uppercase transition-[color,background-color,box-shadow,transform] duration-200 active:scale-95 ${
            activeFilter === "all"
              ? "bg-accent text-white shadow-[0_0_20px_rgba(255,92,168,0.4)]"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          {cfg.filterAll} ({cfg.items.length})
        </button>
        <button
          onClick={() => setActiveFilter("photo")}
          className={`flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium tracking-wider uppercase transition-[color,background-color,box-shadow,transform] duration-200 active:scale-95 ${
            activeFilter === "photo"
              ? "bg-accent text-white shadow-[0_0_20px_rgba(255,92,168,0.4)]"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>{cfg.filterPhotos}</span>
        </button>
        <button
          onClick={() => setActiveFilter("video")}
          className={`flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium tracking-wider uppercase transition-[color,background-color,box-shadow,transform] duration-200 active:scale-95 ${
            activeFilter === "video"
              ? "bg-accent text-white shadow-[0_0_20px_rgba(255,92,168,0.4)]"
              : "text-neutral-400 hover:text-white"
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          <span>{cfg.filterVideos}</span>
        </button>
      </div>

      {/* Grid of Photos & Videos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full px-4 mb-12">
        {filteredItems.map((item, i) => {
          const isVideo = item.type === "video";
          const isBroken = brokenImages[item.id];

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              onClick={() => setSelectedItem(item)}
              className="glass-card rounded-2xl border border-white/[0.08] overflow-hidden group cursor-pointer shadow-[0_10px_35px_rgba(0,0,0,0.4)] hover:border-accent/40 hover:shadow-[0_15px_40px_rgba(255,92,168,0.2)] transition-all duration-300 flex flex-col"
            >
              {/* Media Preview Container */}
              <div className="w-full aspect-[4/3] relative bg-[#090814] overflow-hidden flex items-center justify-center">
                {isVideo ? (
                  <VideoThumbnail src={item.src} pauseAll={Boolean(selectedItem)} />
                ) : !isBroken ? (
                  <FadeImage
                    src={item.src}
                    alt={item.title}
                    onError={() => handleImageError(item.id)}
                    className="w-full h-full object-cover group-hover:scale-105"
                  />
                ) : (
                  // Fallback artistic placeholder if file not uploaded yet
                  <div className="w-full h-full relative p-6 flex flex-col items-center justify-center text-center bg-gradient-to-tr from-[#1b1035] via-[#2a134a] to-[#0e0a24]">
                    <div className="w-14 h-14 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Camera className="w-7 h-7 text-accent/70" />
                    </div>
                    <span className="text-xs text-neutral-300 font-serif italic mb-1">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-neutral-500 font-mono tracking-wider">
                      Drop photo to: {item.src}
                    </span>
                  </div>
                )}

                {/* Top Tag Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase font-semibold bg-black/60 border border-white/10 text-neutral-300 backdrop-blur-md">
                    {item.tag || (isVideo ? "Edits" : "Photo")}
                  </span>
                </div>

                {/* Hover overlay hint */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[1px]">
                  <div className="w-10 h-10 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white transform scale-90 group-hover:scale-100 transition-transform">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Card Meta Content */}
              <div className="p-5 flex flex-col flex-1 justify-between bg-gradient-to-b from-transparent to-black/20">
                <div>
                  {item.title ? (
                    <h3 className="text-lg font-bold text-white tracking-tight mb-1.5 group-hover:text-accent transition-colors">
                      {item.title}
                    </h3>
                  ) : null}
                  <p className="text-xs text-neutral-400 font-sans font-light line-clamp-2 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-sans font-light mt-4 pt-3 border-t border-white/[0.04]">
                  <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                  <span>{item.date}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>


      {/* Lightbox / Video Modal (portalled to body with lightweight scrim for smooth video decoding) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selectedItem && (
              <div
                className="fixed inset-0 z-[100] flex items-center justify-center px-4 overflow-hidden"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {/* Solid scrim backdrop avoids GPU blur contention over WebGL + HD video */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 bg-black/92 cursor-pointer"
                  onClick={() => setSelectedItem(null)}
                />

                {/* Modal Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 16 }}
                  transition={{ type: "spring", damping: 28, stiffness: 260 }}
                  className="bg-[#0b0817] border border-white/[0.1] shadow-[0_25px_60px_rgba(0,0,0,0.9)] rounded-3xl max-w-3xl w-full relative z-10 overflow-hidden flex flex-col"
                >
                  {/* Counter Badge */}
                  <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black/60 border border-white/15 text-[11px] font-mono text-neutral-300">
                    {currentIndex + 1} / {filteredItems.length}
                  </div>

                  {/* Close Button */}
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 border border-white/20 flex items-center justify-center text-neutral-300 hover:text-white hover:bg-black/90 transition-[color,background-color,transform] duration-150 active:scale-95"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Prev Button */}
                  <button
                    onClick={handlePrevItem}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 border border-white/20 flex items-center justify-center text-white/80 hover:text-white transition-[color,background-color,transform] duration-150 active:scale-95 shadow-lg"
                    aria-label="Previous item"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {/* Next Button */}
                  <button
                    onClick={handleNextItem}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 border border-white/20 flex items-center justify-center text-white/80 hover:text-white transition-[color,background-color,transform] duration-150 active:scale-95 shadow-lg"
                    aria-label="Next item"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Media Display */}
                  <div className="w-full max-h-[65vh] bg-black flex items-center justify-center overflow-hidden relative">
                    {selectedItem.type === "video" ? (
                      <video
                        key={selectedItem.src}
                        src={selectedItem.src}
                        controls
                        autoPlay
                        playsInline
                        preload="auto"
                        className="w-full max-h-[65vh] object-contain bg-black"
                      />
                    ) : !brokenImages[selectedItem.id] ? (
                      <FadeImage
                        key={selectedItem.src}
                        src={selectedItem.src}
                        alt={selectedItem.title}
                        className="w-full max-h-[65vh] object-contain"
                      />
                    ) : (
                      <div className="w-full h-64 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-tr from-[#1b1035] to-[#0e0a24]">
                        <Camera className="w-12 h-12 text-accent/50 mb-3" />
                        <p className="text-sm text-neutral-300 font-serif italic mb-1">
                          {selectedItem.title}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Caption and Meta */}
                  <div className="p-6 sm:p-8 flex flex-col border-t border-white/[0.06] bg-[#0d091d]">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase font-semibold bg-accent/10 border border-accent/20 text-accent">
                        {selectedItem.tag || (selectedItem.type === "video" ? "Edits" : "Photo")}
                      </span>
                      <span className="text-xs text-neutral-500 font-sans">
                        {selectedItem.date}
                      </span>
                    </div>
                    {selectedItem.title ? (
                      <h3 className="text-2xl font-bold text-white tracking-tight font-serif mb-2">
                        {selectedItem.title}
                      </h3>
                    ) : null}
                    <p className="text-neutral-300 font-sans font-light leading-relaxed text-sm sm:text-base">
                      {selectedItem.caption}
                    </p>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
