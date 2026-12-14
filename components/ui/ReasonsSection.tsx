"use client";

import { motion } from "framer-motion";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.reasons;

// Pre-computed scatter positions for desktop board
const DESKTOP_POSITIONS = [
  { top: "8%",  left: "5%",  rotate: -8  },
  { top: "12%", left: "30%", rotate: 5   },
  { top: "10%", left: "55%", rotate: -12 },
  { top: "8%",  left: "78%", rotate: 7   },
  { top: "50%", left: "8%",  rotate: 10  },
  { top: "48%", left: "32%", rotate: -6  },
  { top: "52%", left: "56%", rotate: 3   },
  { top: "49%", left: "76%", rotate: -10 },
  { top: "28%", left: "18%", rotate: 4   },
  { top: "30%", left: "45%", rotate: -9  },
  { top: "26%", left: "68%", rotate: 6   },
  { top: "68%", left: "22%", rotate: -5  },
  { top: "70%", left: "50%", rotate: 8   },
  { top: "66%", left: "74%", rotate: -7  },
];

// Pre-computed slight tilts for mobile grid
const MOBILE_TILTS = [-4, 3, -6, 5, -3, 4, -5, 6, -2, 5, -4, 3];

const NOTE_COLORS = [
  "#FFF176", "#F8BBD0", "#B3E5FC", "#C8E6C9",
  "#FFE0B2", "#E1BEE7", "#FFF9C4", "#DCEDC8",
  "#FFCCBC", "#D1C4E9", "#B2DFDB", "#F0F4C3",
  "#FFE082", "#CE93D8",
];

export const ReasonsSection = () => {
  return (
    <section className="min-h-screen w-full py-24 px-4 relative z-10 pointer-events-auto overflow-hidden flex flex-col items-center">
      <div className="max-w-4xl w-full text-center mb-12">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white">{cfg.heading}</h2>
        <p className="text-neutral-400 font-sans font-light text-sm sm:text-base">{cfg.description}</p>
      </div>

      {/* Mobile Grid Layout (< md screens) */}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-md w-full px-2 md:hidden">
        {cfg.items.map((reason, i) => {
          const tilt = MOBILE_TILTS[i % MOBILE_TILTS.length];
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.85, rotate: tilt }}
              whileInView={{ opacity: 1, scale: 1, rotate: tilt }}
              whileTap={{ scale: 1.05, rotate: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 220 }}
              className="relative w-full aspect-square flex items-center justify-center text-center p-3 rounded-sm shadow-md"
              style={{
                backgroundColor: NOTE_COLORS[i % NOTE_COLORS.length],
              }}
            >
              {/* Tape detail */}
              <div
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-10 h-4 opacity-50"
                style={{ background: "rgba(255,255,255,0.7)", transform: "translateX(-50%) rotate(1deg)" }}
              />
              <p className="handwriting text-base sm:text-lg font-bold leading-snug text-neutral-800 select-none">
                {reason}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Desktop Scattered Board Layout (>= md screens) */}
      <div className="hidden md:block relative w-full max-w-6xl" style={{ height: "70vh" }}>
        {cfg.items.map((reason, i) => {
          const pos = DESKTOP_POSITIONS[i % DESKTOP_POSITIONS.length];
          const delay = i * 0.1;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0, rotate: pos.rotate }}
              whileInView={{ opacity: 1, scale: 1, rotate: pos.rotate }}
              whileHover={{ scale: 1.18, rotate: 0, zIndex: 50, boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay, type: "spring", stiffness: 200, damping: 18 }}
              className="absolute w-44 h-44 flex items-center justify-center text-center cursor-pointer p-4 rounded-sm"
              style={{
                top: pos.top,
                left: pos.left,
                backgroundColor: NOTE_COLORS[i % NOTE_COLORS.length],
                boxShadow: "3px 3px 12px rgba(0,0,0,0.25)",
              }}
            >
              <div
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-14 h-5 opacity-50"
                style={{ background: "rgba(255,255,255,0.6)", transform: "translateX(-50%) rotate(2deg)" }}
              />
              <p className="handwriting text-xl font-bold leading-tight text-neutral-800 select-none">
                {reason}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
