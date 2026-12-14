"use client";

import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { Clock, MapPin, Heart } from "lucide-react";
import { siteConfig } from "@/lib/config";
import { WaitQuestionPopup } from "./WaitQuestionPopup";

const cfg = siteConfig.distance;
const sender = siteConfig.people.sender;
const receiver = siteConfig.people.receiver;
const targetDistance = siteConfig.people.distanceKm;

// SVG arc path from left to right (used for stroke-dashoffset animation)
const ARC_PATH = "M 24 68 Q 210 -20 396 68";

// Points along the arc for the plane to follow (pre-computed bezier samples)
// t=0..1 along cubic bezier: P = (1-t)²·P0 + 2(1-t)t·P1 + t²·P2
function getArcPoint(t: number) {
  const p0 = { x: 24, y: 68 };
  const p1 = { x: 210, y: -20 };
  const p2 = { x: 396, y: 68 };
  const x = (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * p1.x + t ** 2 * p2.x;
  const y = (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * p1.y + t ** 2 * p2.y;
  // Tangent for rotation angle
  const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  return { x, y, angle };
}

export const DistanceSection = () => {
  const [distance, setDistance] = useState(0);
  const [senderTime, setSenderTime] = useState("");
  const [receiverTime, setReceiverTime] = useState("");
  const [planeT, setPlaneT] = useState(0);
  const [isWaitPopupOpen, setIsWaitPopupOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleViewportEnter = () => {
    if (hasAutoOpened) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    // Only auto-trigger if user actually stops and lingers on Distance for 2.2s
    timerRef.current = setTimeout(() => {
      const el = sectionRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        // Check if section is actively on screen (not scrolled away!)
        const isStillInView =
          rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25;
        if (isStillInView) {
          setIsWaitPopupOpen(true);
          setHasAutoOpened(true);
        }
      }
    }, 2200);
  };

  const handleViewportLeave = () => {
    // Fast scroll detected: user scrolled past this section before 2.2s, cancel immediately!
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Animated distance counter
  useEffect(() => {
    let start = 0;
    const stepTime = 16;
    const steps = 2000 / stepTime;
    const increment = targetDistance / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= targetDistance) { setDistance(targetDistance); clearInterval(timer); }
      else setDistance(Math.floor(start));
    }, stepTime);
    return () => clearInterval(timer);
  }, []);

  // Live timezone clocks
  useEffect(() => {
    const fmt = (tz: string): Intl.DateTimeFormatOptions => ({
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true, timeZone: tz,
    });
    const update = () => {
      const now = new Date();
      setSenderTime(now.toLocaleTimeString("en-GB", fmt(sender.timezone)));
      setReceiverTime(now.toLocaleTimeString("en-GB", fmt(receiver.timezone)));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // Animate plane t (0→1) in a loop using rAF for smooth motion on the arc
  useEffect(() => {
    let rafId: number;
    let t = 0;
    const speed = 0.0006; // controls flight speed — lower = slower
    const animate = () => {
      t = (t + speed) % 1;
      setPlaneT(t);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const plane = getArcPoint(planeT);

  // Contrail: sample a few points behind the plane
  const contrailPoints = Array.from({ length: 12 }, (_, i) => {
    const ct = Math.max(0, planeT - (i + 1) * 0.012);
    return getArcPoint(ct);
  });

  return (
    <section ref={sectionRef} className="min-h-screen w-full flex flex-col items-center justify-center py-24 px-4 relative z-10 pointer-events-auto">
      <div className="max-w-4xl w-full text-center mb-16">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white">{cfg.heading}</h2>
        <p className="text-neutral-400 font-sans font-light max-w-md mx-auto text-sm sm:text-base">{cfg.description}</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.3 }}
        onViewportEnter={handleViewportEnter}
        onViewportLeave={handleViewportLeave}
        className="glass-card w-full max-w-3xl rounded-3xl border border-white/[0.05] p-6 sm:p-10 shadow-[0_15px_45px_rgba(0,0,0,0.4)] relative overflow-hidden"
      >
        {/* Subtle grid bg */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

        {/* City Clocks Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 border-b border-white/[0.05] pb-8 mb-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-neutral-400 font-sans text-xs uppercase tracking-wider font-semibold">
              <MapPin className="w-3.5 h-3.5 text-accent" /><span>Location Alpha</span>
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">{sender.city}, {sender.country}</h3>
            <p className="text-xs text-neutral-500 font-sans">{sender.coordinates}</p>
            <div className="flex items-center gap-2 mt-2 font-mono text-sm text-neutral-300 bg-white/[0.02] border border-white/[0.05] py-1 px-3 rounded-lg w-max">
              <Clock className="w-4 h-4 text-neutral-400" />
              <span>{senderTime || "00:00:00 AM"}</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 md:items-end md:text-right">
            <div className="flex items-center gap-2 md:flex-row-reverse text-neutral-400 font-sans text-xs uppercase tracking-wider font-semibold">
              <MapPin className="w-3.5 h-3.5 text-primary" /><span>Location Beta</span>
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">{receiver.city}, {receiver.country}</h3>
            <p className="text-xs text-neutral-500 font-sans">{receiver.coordinates}</p>
            <div className="flex items-center gap-2 md:flex-row-reverse mt-2 font-mono text-sm text-neutral-300 bg-white/[0.02] border border-white/[0.05] py-1 px-3 rounded-lg w-max md:ml-auto">
              <Clock className="w-4 h-4 text-neutral-400" />
              <span>{receiverTime || "00:00:00 AM"}</span>
            </div>
          </div>
        </div>

        {/* ── Flight Path SVG Canvas ─────────────────────────────── */}
        <div className="relative w-full mb-8 overflow-visible" style={{ height: "110px" }}>
          <svg
            viewBox="0 0 420 90"
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-0 w-full h-full overflow-visible"
          >
            <defs>
              <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor="#FF5CA8" stopOpacity="0.05" />
                <stop offset="50%"  stopColor="#FF5CA8" stopOpacity="0.5"  />
                <stop offset="100%" stopColor="#6A5CFF" stopOpacity="0.05" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            {/* Dashed arc base */}
            <path d={ARC_PATH} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" strokeDasharray="5 5" />
            {/* Glowing arc highlight */}
            <path d={ARC_PATH} fill="none" stroke="url(#arcGrad)" strokeWidth="1" />

            {/* Origin dot — Svilengrad */}
            <circle cx="24" cy="68" r="5" fill="#FF5CA8" opacity="0.9" filter="url(#glow)" />
            <circle cx="24" cy="68" r="9" fill="none" stroke="#FF5CA8" strokeWidth="1" opacity="0.3">
              <animate attributeName="r" values="5;14;5" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" />
            </circle>

            {/* Destination dot — Lucknow */}
            <circle cx="396" cy="68" r="5" fill="#6A5CFF" opacity="0.9" filter="url(#glow)" />
            <circle cx="396" cy="68" r="9" fill="none" stroke="#6A5CFF" strokeWidth="1" opacity="0.3">
              <animate attributeName="r" values="5;14;5" dur="2.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.4;0;0.4" dur="2.5s" repeatCount="indefinite" />
            </circle>

            {/* Contrail dots — fading trail behind plane */}
            {contrailPoints.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={Math.max(0.5, 2 - i * 0.15)}
                fill="#FF5CA8"
                opacity={Math.max(0, 0.45 - i * 0.038)}
              />
            ))}

            {/* Plane icon — rotated along tangent */}
            <g
              transform={`translate(${plane.x}, ${plane.y}) rotate(${plane.angle})`}
              filter="url(#glow)"
            >
              {/* Plane body as SVG path */}
              <path
                d="M0,-7 L4,3 L0,1 L-4,3 Z"
                fill="#ffffff"
                opacity="0.95"
              />
              <path
                d="M-6,1 L0,-1 L6,1 L0,0 Z"
                fill="#FF5CA8"
                opacity="0.85"
              />
            </g>
          </svg>
        </div>
        {/* ────────────────────────────────────────────────────────── */}

        {/* Distance Counter */}
        <div className="flex flex-col items-center text-center relative z-10">
          <span className="text-[10px] tracking-[0.25em] font-semibold uppercase text-neutral-400 font-sans mb-2">{cfg.routeLabel}</span>
          <h2 className="text-5xl sm:text-6xl font-black text-white tracking-wider glow-text mb-4 font-sans">
            {distance.toLocaleString()} <span className="text-xl sm:text-2xl font-light text-neutral-400 uppercase font-sans">{cfg.unit}</span>
          </h2>
          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-white/20 to-transparent my-4"></div>
          <h4 className="font-handwriting text-3xl sm:text-4xl text-accent glow-text leading-relaxed">{cfg.heartMessage}</h4>

          {/* Interactive "Will you wait?" trigger button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsWaitPopupOpen(true)}
            className="mt-6 px-5 py-2.5 rounded-full bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 hover:border-pink-500/60 text-pink-300 text-xs font-sans tracking-wider flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(236,72,153,0.18)] group cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400 group-hover:scale-110 transition-transform" />
            <span>Will you wait? ♡</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Pop-up Question Modal */}
      <WaitQuestionPopup
        isOpen={isWaitPopupOpen}
        onClose={() => setIsWaitPopupOpen(false)}
      />
    </section>
  );
};
