"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Calendar, MessageCircle, Heart, Star, Maximize2, X, Image as ImageIcon } from "lucide-react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.timeline;

const iconMap: Record<string, typeof Heart> = {
  message: MessageCircle,
  calendar: Calendar,
  heart: Heart,
  star: Star,
};

const colorMap: Record<string, string> = {
  message: "from-[#6A5CFF] to-[#8A2EFF]",
  calendar: "from-[#FF5CA8] to-[#FFD166]",
  star: "from-[#8A2EFF] to-[#FF5CA8]",
  heart: "from-[#FFD166] to-[#6A5CFF]",
};

export const TimelineSection = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section className="min-h-screen w-full flex flex-col items-center justify-center py-32 px-4 relative z-10 pointer-events-auto">
      <div className="max-w-4xl w-full text-center mb-20">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white font-serif">
          {cfg.heading}
        </h2>
        <p className="text-neutral-400 font-sans font-light max-w-md mx-auto text-sm sm:text-base">
          {cfg.description}
        </p>
      </div>

      <div className="w-full max-w-4xl flex flex-col gap-12 relative">
        {/* Center glowing timeline line */}
        <div className="absolute left-4 md:left-1/2 top-4 bottom-4 w-[2px] bg-gradient-to-b from-[#6A5CFF] via-[#FF5CA8] to-[#FFD166] opacity-30 transform md:-translate-x-1/2"></div>

        {cfg.events.map((event, index) => {
          const Icon = iconMap[event.icon] || Heart;
          const color = colorMap[event.icon] || colorMap.heart;
          const hasSingleImage = "image" in event && Boolean(event.image);
          const hasMultipleImages = "images" in event && Array.isArray((event as any).images) && (event as any).images.length > 0;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className={`flex flex-col md:flex-row items-stretch w-full relative ${
                index % 2 === 0 ? "md:justify-start md:text-right" : "md:justify-end md:text-left"
              }`}
            >
              <div className="w-full md:w-5/12 pl-12 md:pl-0 flex flex-col justify-center">
                <div className="glass-card p-6 sm:p-7 rounded-2xl border border-white/[0.06] relative overflow-hidden group shadow-[0_10px_35px_rgba(0,0,0,0.4)] hover:border-white/15 transition-all duration-300">
                  <div
                    className={`absolute -right-12 -top-12 w-24 h-24 rounded-full bg-gradient-to-tr ${color} opacity-10 blur-xl group-hover:opacity-20 transition-opacity duration-500`}
                  ></div>

                  {/* Year / Date Badge (renders only if date string is non-empty) */}
                  {event.year ? (
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider text-accent bg-accent/10 border border-accent/20 mb-3 ${
                        index % 2 === 0 ? "md:flex-row-reverse" : "md:flex-row"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      {event.year}
                    </div>
                  ) : null}

                  {/* Card Title */}
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 tracking-tight font-serif">
                    {event.title}
                  </h3>

                  {/* Single Photo/Chat Screenshot */}
                  {hasSingleImage && event.image && !failedImages[event.image] ? (
                    <div
                      onClick={() => setSelectedImage(event.image as string)}
                      className="w-full max-w-[260px] my-3 rounded-xl overflow-hidden border border-white/10 relative group/img cursor-pointer mx-auto md:mx-0 shadow-md inline-block"
                    >
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-auto max-h-56 object-cover object-top group-hover/img:scale-105 transition-transform duration-300"
                        onError={() => setFailedImages((prev) => ({ ...prev, [event.image as string]: true }))}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                        <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Multi-Photo Grid (e.g. Late Night Talks) */}
                  {hasMultipleImages && ((event as any).images as string[]).some((src) => !failedImages[src]) ? (
                    <div className="grid grid-cols-2 gap-2 my-3 max-w-[280px] mx-auto md:mx-0">
                      {((event as any).images as string[])
                        .filter((imgSrc) => !failedImages[imgSrc])
                        .map((imgSrc, imgIdx) => (
                          <div
                            key={imgIdx}
                            onClick={() => setSelectedImage(imgSrc)}
                            className="aspect-square rounded-xl overflow-hidden border border-white/10 relative group/img cursor-pointer shadow-sm bg-gradient-to-tr from-[#1b1035] to-[#0e0a24] flex items-center justify-center"
                          >
                            <img
                              src={imgSrc}
                              alt={`${event.title} ${imgIdx + 1}`}
                              className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                              onError={() => setFailedImages((prev) => ({ ...prev, [imgSrc]: true }))}
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                              <Maximize2 className="w-3.5 h-3.5 text-white" />
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : null}

                  {/* Card Description */}
                  <p className="text-neutral-400 font-sans font-light text-sm leading-relaxed mt-1">
                    {event.description}
                  </p>
                </div>
              </div>

              {/* Center Timeline Node Icon */}
              <div className="absolute left-0 md:left-1/2 top-6 md:top-1/2 transform -translate-x-1/2 md:-translate-y-1/2 z-20 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-[#090B1A] border-2 border-white/20 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.8)]">
                  <Icon className="w-4 h-4 text-neutral-300" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Lightbox Modal for Timeline Images */}
      <AnimatePresence>
        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-xl cursor-pointer"
              onClick={() => setSelectedImage(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="bg-[#0b0817] border border-white/[0.1] shadow-2xl rounded-3xl max-w-sm sm:max-w-md w-full relative z-10 overflow-hidden flex flex-col p-2"
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/60 border border-white/20 flex items-center justify-center text-neutral-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-full max-h-[80vh] overflow-y-auto rounded-2xl flex items-center justify-center">
                <img
                  src={selectedImage}
                  alt="Timeline detail"
                  className="w-full h-auto object-contain rounded-xl"
                  onError={(e) => {
                    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
                    (e.currentTarget as HTMLImageElement).src = `${basePath}/media/photos/photo1.jpg`;
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
