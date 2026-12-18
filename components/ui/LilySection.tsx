"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { siteConfig } from "@/lib/config";

type LilyItem = {
  bg: string;
  en: string;
};

// Deterministic ambient glow dots (no Math.random() for SSR/hydration safety)
const AMBIENT_DOTS = [
  { top: "10%", left: "8%", size: 5, delay: 0.0, duration: 5.2, driftY: -18 },
  { top: "18%", left: "88%", size: 4, delay: 0.8, duration: 6.1, driftY: -14 },
  { top: "36%", left: "5%", size: 3, delay: 1.5, duration: 4.8, driftY: -16 },
  { top: "48%", left: "93%", size: 5, delay: 0.4, duration: 5.8, driftY: -20 },
  { top: "70%", left: "10%", size: 4, delay: 1.9, duration: 6.4, driftY: -15 },
  { top: "76%", left: "86%", size: 6, delay: 0.6, duration: 5.5, driftY: -22 },
  { top: "88%", left: "26%", size: 3, delay: 1.2, duration: 5.0, driftY: -12 },
  { top: "84%", left: "72%", size: 4, delay: 2.2, duration: 6.0, driftY: -16 },
];

// Deterministic per-card sparkle offsets when bloomed
const CARD_SPARKLES = [
  { cx: "24%", cy: "26%", size: 3, delay: 0.0 },
  { cx: "76%", cy: "24%", size: 2.5, delay: 0.45 },
  { cx: "18%", cy: "54%", size: 2, delay: 0.9 },
  { cx: "82%", cy: "52%", size: 3, delay: 1.2 },
];

// Soft per-lily color tint accents for subtle garden variety
const LILY_PALETTES = [
  { outerStart: "#ffd6e7", outerMid: "#f9a8d4", outerEnd: "#fff5f9", innerStart: "#ffeef6", innerEnd: "#ffffff", glow: "rgba(255, 130, 185, 0.42)", dot: "#ffd1e6" },
  { outerStart: "#f5d0fe", outerMid: "#f0abfc", outerEnd: "#fdf4ff", innerStart: "#fae8ff", innerEnd: "#ffffff", glow: "rgba(216, 130, 255, 0.38)", dot: "#f3c4ff" },
  { outerStart: "#ffe4e6", outerMid: "#fda4af", outerEnd: "#fff1f2", innerStart: "#fff5f7", innerEnd: "#ffffff", glow: "rgba(255, 148, 172, 0.42)", dot: "#ffd6de" },
  { outerStart: "#ffd9ec", outerMid: "#f472b6", outerEnd: "#fff7fb", innerStart: "#ffeaf5", innerEnd: "#ffffff", glow: "rgba(244, 114, 182, 0.40)", dot: "#ffc8e4" },
  { outerStart: "#e9d5ff", outerMid: "#e879f9", outerEnd: "#fffaff", innerStart: "#f5ebff", innerEnd: "#ffffff", glow: "rgba(210, 132, 255, 0.38)", dot: "#edd6ff" },
  { outerStart: "#ffe1ec", outerMid: "#fb7185", outerEnd: "#fff8fa", innerStart: "#fff0f5", innerEnd: "#ffffff", glow: "rgba(251, 135, 165, 0.42)", dot: "#ffd4e3" },
] as const;

const OUTER_ANGLES = [-116, 0, 116] as const;
const INNER_ANGLES = [-58, 58, 180] as const;

const OUTER_PETAL_PATH =
  "M 0 6 C -18 -10, -28 -36, -15 -58 C -9 -69, -2 -76, 0 -80 C 2 -76, 9 -69, 15 -58 C 28 -36, 18 -10, 0 6 Z";
const INNER_PETAL_PATH =
  "M 0 5 C -15 -10, -23 -32, -12 -52 C -7 -62, -2 -68, 0 -72 C 2 -68, 7 -62, 12 -52 C 23 -32, 15 -10, 0 5 Z";

const STAMENS = [
  { d: "M 0 0 Q -14 -20 -22 -34", tipX: -22, tipY: -34, rot: -32 },
  { d: "M 0 0 Q -7 -24 -10 -40", tipX: -10, tipY: -40, rot: -14 },
  { d: "M 0 0 Q 2 -25 2 -42", tipX: 2, tipY: -42, rot: 4 },
  { d: "M 0 0 Q 10 -22 14 -38", tipX: 14, tipY: -38, rot: 22 },
  { d: "M 0 0 Q 16 -16 24 -28", tipX: 24, tipY: -28, rot: 40 },
] as const;

const LilyCard = ({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: LilyItem;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const bloomed = isOpen || isHovered;
  const palette = LILY_PALETTES[index % LILY_PALETTES.length];
  const uid = `lily-${index}`;

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      aria-pressed={isOpen}
      aria-label={`${item.bg} — ${item.en}`}
      initial={{ opacity: 0, y: 26, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: index * 0.09,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileTap={{ scale: 0.97 }}
      className="group relative flex flex-col items-center justify-between text-center rounded-3xl p-6 min-h-[300px] sm:min-h-[320px] w-full overflow-hidden border border-white/[0.08] bg-white/[0.025] backdrop-blur-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/70 transition-[border-color,background-color] duration-500"
      style={{
        borderColor: bloomed ? "rgba(255, 160, 205, 0.38)" : "rgba(255, 255, 255, 0.08)",
        backgroundColor: bloomed ? "rgba(255, 140, 195, 0.055)" : "rgba(255, 255, 255, 0.02)",
      }}
    >
      {/* Ambient radial glow behind the lily (GPU-only transform + opacity) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full"
        style={{
          background: `radial-gradient(circle, ${palette.glow} 0%, rgba(255, 92, 168, 0.12) 42%, transparent 72%)`,
        }}
        animate={{
          opacity: bloomed ? 0.95 : 0.38,
          scale: bloomed ? 1.2 : 0.84,
        }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Subtle floating sparkle dots inside card */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {CARD_SPARKLES.map((s, sIdx) => (
          <motion.span
            key={sIdx}
            className="absolute rounded-full"
            style={{
              left: s.cx,
              top: s.cy,
              width: s.size,
              height: s.size,
              backgroundColor: palette.dot,
              boxShadow: `0 0 8px ${palette.dot}`,
            }}
            animate={
              bloomed
                ? {
                    opacity: [0.2, 0.9, 0.2],
                    y: [0, -14, -24],
                    scale: [0.8, 1.25, 0.7],
                  }
                : { opacity: 0.18, y: 0, scale: 0.8 }
            }
            transition={{
              duration: 2.8,
              delay: s.delay,
              repeat: bloomed ? Infinity : 0,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Tiny index number */}
      <span className="relative z-10 self-end text-[10px] font-sans tracking-[0.22em] text-pink-200/45 uppercase">
        0{index + 1}
      </span>

      {/* Pure delicate SVG Lily */}
      <div className="relative z-10 w-44 h-44 -mt-3 -mb-1 flex items-center justify-center">
        <svg
          viewBox="0 0 200 220"
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-outer`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={palette.outerStart} stopOpacity="0.92" />
              <stop offset="48%" stopColor={palette.outerMid} stopOpacity="0.72" />
              <stop offset="100%" stopColor={palette.outerEnd} stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id={`${uid}-inner`} x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor={palette.innerStart} stopOpacity="0.92" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="100%" stopColor={palette.innerEnd} stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id={`${uid}-stem`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.78" />
              <stop offset="65%" stopColor="#34d399" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id={`${uid}-leaf`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.62" />
            </linearGradient>
            <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.98" />
              <stop offset="48%" stopColor="#f9a8d4" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#f9a8d4" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Slender stem & leaves */}
          <g>
            <path
              d="M 100 212 C 98 184, 102 146, 100 104"
              fill="none"
              stroke={`url(#${uid}-stem)`}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <motion.path
              d="M 99 178 C 82 164, 62 152, 50 134 C 66 138, 86 152, 99 170 Z"
              fill={`url(#${uid}-leaf)`}
              style={{ transformOrigin: "99px 176px" }}
              animate={{
                rotate: bloomed ? -6 : 0,
                scale: bloomed ? 1.04 : 0.98,
              }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.path
              d="M 101 168 C 118 154, 136 144, 150 128 C 134 132, 114 146, 101 162 Z"
              fill={`url(#${uid}-leaf)`}
              style={{ transformOrigin: "101px 166px" }}
              animate={{
                rotate: bloomed ? 6 : 0,
                scale: bloomed ? 1.04 : 0.98,
              }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
          </g>

          {/* Flower blossom group */}
          <g transform="translate(100, 96)">
            {/* Soft luminous aura at petal core */}
            <motion.circle
              cx="0"
              cy="0"
              r="34"
              fill={`url(#${uid}-core)`}
              animate={{
                scale: bloomed ? 1.45 : 0.85,
                opacity: bloomed ? 0.95 : 0.5,
              }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Outer glowing petals */}
            {OUTER_ANGLES.map((angle, pIdx) => (
              <motion.g
                key={`outer-${pIdx}`}
                initial={{ scale: 0.72, rotate: angle * 0.82 }}
                animate={{
                  rotate: bloomed ? angle : angle * 0.84,
                  scale: bloomed ? 1.08 : 0.82,
                  y: bloomed ? -2 : 4,
                }}
                transition={{
                  type: "spring",
                  stiffness: 170,
                  damping: 20,
                  delay: bloomed ? pIdx * 0.035 : 0,
                }}
                style={{ transformOrigin: "0px 0px" }}
              >
                <path
                  d={OUTER_PETAL_PATH}
                  fill={`url(#${uid}-outer)`}
                  stroke="rgba(255, 255, 255, 0.55)"
                  strokeWidth="0.9"
                />
                <path
                  d="M 0 0 Q -0.8 -36 0 -72"
                  fill="none"
                  stroke="rgba(255, 190, 220, 0.65)"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
                {/* Delicate Oriental lily blush freckles */}
                <circle cx="-4" cy="-22" r="1.05" fill="#f472b6" opacity="0.45" />
                <circle cx="4.5" cy="-26" r="0.95" fill="#f472b6" opacity="0.42" />
                <circle cx="-2" cy="-34" r="0.9" fill="#f472b6" opacity="0.35" />
                <circle cx="3" cy="-19" r="0.85" fill="#f472b6" opacity="0.38" />
              </motion.g>
            ))}

            {/* Inner pearlescent petals */}
            {INNER_ANGLES.map((angle, pIdx) => (
              <motion.g
                key={`inner-${pIdx}`}
                initial={{ scale: 0.64, rotate: angle * 0.78 }}
                animate={{
                  rotate: bloomed ? angle : angle * 0.8,
                  scale: bloomed ? 1.02 : 0.74,
                  y: bloomed ? -1 : 3,
                }}
                transition={{
                  type: "spring",
                  stiffness: 185,
                  damping: 21,
                  delay: bloomed ? 0.05 + pIdx * 0.035 : 0,
                }}
                style={{ transformOrigin: "0px 0px" }}
              >
                <path
                  d={INNER_PETAL_PATH}
                  fill={`url(#${uid}-inner)`}
                  stroke="rgba(255, 225, 240, 0.85)"
                  strokeWidth="0.85"
                />
                <path
                  d="M 0 0 Q 0.6 -32 0 -64"
                  fill="none"
                  stroke="rgba(249, 168, 212, 0.55)"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />
              </motion.g>
            ))}

            {/* Golden-pink stamens */}
            <motion.g
              animate={{
                scale: bloomed ? 1.08 : 0.76,
                opacity: bloomed ? 1 : 0.72,
              }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "0px 0px" }}
            >
              {STAMENS.map((st, sIdx) => (
                <g key={sIdx}>
                  <path
                    d={st.d}
                    fill="none"
                    stroke="#fbcfe8"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                  <ellipse
                    cx={st.tipX}
                    cy={st.tipY}
                    rx="3.2"
                    ry="1.6"
                    transform={`rotate(${st.rot} ${st.tipX} ${st.tipY})`}
                    fill="#fbbf24"
                  />
                </g>
              ))}
              {/* Luminous heart center */}
              <circle cx="0" cy="0" r="5" fill="#fffbeb" opacity="0.95" />
              <circle cx="0" cy="0" r="2.6" fill="#f9a8d4" opacity="0.85" />
            </motion.g>
          </g>
        </svg>
      </div>

      {/* Phrase reveal area */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[68px] w-full mt-1">
        <AnimatePresence mode="wait" initial={false}>
          {bloomed ? (
            <motion.div
              key="revealed"
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center gap-1"
            >
              <span className="font-serif text-xl sm:text-2xl font-semibold tracking-wide text-pink-50 glow-text leading-snug">
                {item.bg}
              </span>
              <span className="font-sans text-xs sm:text-sm font-light tracking-wide text-pink-200/75">
                {item.en}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="hint"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-[11px] font-sans uppercase tracking-[0.24em] text-pink-200/45 group-hover:text-pink-200/75 transition-colors">
                Tap to bloom
              </span>
              <span className="text-[10px] font-serif italic text-white/25">
                ✦
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  );
};

export const LilySection = () => {
  const cfg = siteConfig.lilies;
  const total = cfg.items.length;

  const [bloomedSet, setBloomedSet] = useState<Set<number>>(() => new Set());
  const burstTriggeredRef = useRef(false);

  const allBloomed = bloomedSet.size === total && total > 0;

  useEffect(() => {
    if (allBloomed && !burstTriggeredRef.current) {
      burstTriggeredRef.current = true;
      window.dispatchEvent(new CustomEvent("love:heart-burst"));
    } else if (!allBloomed) {
      burstTriggeredRef.current = false;
    }
  }, [allBloomed]);

  const toggleLily = useCallback((index: number) => {
    setBloomedSet((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(() => {
    setBloomedSet((prev) =>
      prev.size === total && total > 0
        ? new Set()
        : new Set(cfg.items.map((_, i) => i))
    );
  }, [total, cfg.items]);

  return (
    <section
      id="lilies"
      className="min-h-screen w-full py-28 px-4 relative z-10 pointer-events-auto flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Subtle floating ambient glow dots (GPU-only transform + opacity) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {AMBIENT_DOTS.map((dot, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-pink-200"
            style={{
              top: dot.top,
              left: dot.left,
              width: dot.size,
              height: dot.size,
              boxShadow: "0 0 12px rgba(255, 160, 210, 0.75)",
            }}
            animate={{
              y: [0, dot.driftY, 0],
              opacity: [0.18, 0.7, 0.18],
              scale: [0.9, 1.2, 0.9],
            }}
            transition={{
              duration: dot.duration,
              delay: dot.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-2xl w-full text-center mb-10 flex flex-col items-center"
      >
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-500/10 border border-pink-400/25 text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-[0.26em] text-pink-200/90 mb-5">
          <Sparkles className="w-3 h-3 text-pink-300" />
          {cfg.badge}
        </span>

        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white glow-text mb-4">
          {cfg.heading}
        </h2>

        <p className="text-neutral-300/80 font-sans font-light text-sm sm:text-base max-w-lg leading-relaxed">
          {cfg.description}
        </p>

        {/* Bloom All / Reset toggle button */}
        <motion.button
          type="button"
          onClick={handleToggleAll}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          className="mt-7 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-pink-500/20 via-fuchsia-500/20 to-pink-500/20 hover:from-pink-500/30 hover:to-fuchsia-500/30 border border-pink-300/35 hover:border-pink-300/60 text-pink-100 text-xs sm:text-sm font-sans font-medium tracking-wider shadow-[0_0_24px_rgba(255,92,168,0.2)] transition-colors duration-300 active:scale-95 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-pink-300" />
          <span>{allBloomed ? cfg.resetLabel : cfg.bloomAllLabel}</span>
          <span className="ml-1 text-[11px] font-mono text-pink-200/65">
            {bloomedSet.size}/{total}
          </span>
        </motion.button>
      </motion.div>

      {/* Balanced 1/2/3-column lily garden grid */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl w-full">
        {cfg.items.map((item, index) => (
          <LilyCard
            key={index}
            item={item}
            index={index}
            isOpen={bloomedSet.has(index)}
            onToggle={() => toggleLily(index)}
          />
        ))}
      </div>
    </section>
  );
};
