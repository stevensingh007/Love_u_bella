"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig } from "@/lib/config";

// ─── Types ────────────────────────────────────────────────────
interface VoiceNote {
  id: string;
  title: string;
  caption: string;
  src: string;
  duration: number;
}

interface ObsessionVideo {
  id: string;
  title: string;
  caption: string;
  src: string;
}

// ─── Deterministic Waveform Bars (scrubbable, GPU-only pulse) ─
// Precomputed normalized heights (0.18..1.0) so SSR & client match
// with zero randomness and zero layout thrashing while playing.
const WAVEFORM_HEIGHTS = [
  0.32, 0.56, 0.42, 0.78, 0.64, 0.92, 0.52, 0.36,
  0.74, 0.96, 0.68, 0.48, 0.84, 0.58, 0.38, 0.88,
  1.0,  0.62, 0.44, 0.82, 0.72, 0.34, 0.66, 0.9,
  0.54, 0.4,  0.76, 0.6,  0.46, 0.8,  0.5,  0.3,
];

const WaveformBars = ({
  playing,
  progress,
  onSeek,
  seekRef,
  loaded,
}: {
  playing: boolean;
  progress: number;
  onSeek: (e: React.MouseEvent<HTMLDivElement>) => void;
  seekRef: React.RefObject<HTMLDivElement>;
  loaded: boolean;
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const barCount = WAVEFORM_HEIGHTS.length;

  return (
    <div
      ref={seekRef}
      onClick={onSeek}
      role="slider"
      aria-label="Audio progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      tabIndex={0}
      className="relative flex items-center justify-between gap-[3px] h-11 px-1 cursor-pointer select-none group rounded-lg"
      style={{ background: "rgba(255,255,255,0.02)" }}
    >
      {WAVEFORM_HEIGHTS.map((h, i) => {
        const barRatio = (i + 0.5) / barCount;
        const filled = barRatio <= clamped;
        const heightPx = Math.round(h * 34);
        const pulseDur = 0.75 + (i % 5) * 0.14;
        const pulseDelay = (i % 7) * 0.08;

        return (
          <span
            key={i}
            className="flex-1 min-w-[2px] max-w-[5px] rounded-full transition-opacity duration-150"
            style={{
              height: `${heightPx}px`,
              transformOrigin: "center",
              background: filled
                ? "linear-gradient(180deg, #f472b6 0%, #ec4899 55%, #a855f7 100%)"
                : loaded
                ? "rgba(255,255,255,0.18)"
                : "rgba(255,255,255,0.1)",
              opacity: filled ? 1 : playing ? 0.55 : 0.75,
              animation: playing
                ? `waveformPulse ${pulseDur}s ease-in-out ${pulseDelay}s infinite alternate`
                : "none",
              willChange: playing ? "transform, opacity" : "auto",
            }}
          />
        );
      })}
    </div>
  );
};

// ─── Single voice card ────────────────────────────────────────
const VoiceCard = ({ note, index }: { note: VoiceNote; index: number }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(note.duration || 0);
  const [loaded, setLoaded] = useState(false);
  // "missing" = file not found (404); distinguishes from a real decode error
  const [missing, setMissing] = useState(false);
  const seekRef = useRef<HTMLDivElement>(null);

  const fmt = (s: number) => {
    if (!isFinite(s) || s < 0) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      // Reset error state so users can retry after adding files
      setMissing(false);
      a.play()
        .then(() => setPlaying(true))
        .catch(() => {
          setMissing(true);
          setPlaying(false);
        });
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = audioRef.current;
    if (!a || !seekRef.current || !loaded) return;
    const rect = seekRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    a.currentTime = ratio * a.duration;
  };

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.load();
    const onTime = () => {
      setCurrentTime(a.currentTime);
      setProgress(a.duration ? a.currentTime / a.duration : 0);
    };
    const onLoaded = () => {
      if (a.duration && isFinite(a.duration)) {
        setTotalDuration(a.duration);
      }
      setLoaded(true);
      setMissing(false);
    };
    const onEnded = () => setPlaying(false);
    const onError = () => {
      setMissing(true);
      setPlaying(false);
    };
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onLoaded);
    a.addEventListener("canplay", onLoaded);
    a.addEventListener("ended", onEnded);
    a.addEventListener("error", onError);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onLoaded);
      a.removeEventListener("canplay", onLoaded);
      a.removeEventListener("ended", onEnded);
      a.removeEventListener("error", onError);
    };
  }, [note.src]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.12 }}
      className="relative rounded-2xl overflow-hidden border border-white/[0.07] pointer-events-auto"
      style={{
        background: "rgba(255,255,255,0.03)",
        boxShadow: playing
          ? "0 0 0 1px rgba(236,72,153,0.25), 0 8px 48px rgba(168,85,247,0.2)"
          : "0 4px 24px rgba(0,0,0,0.4)",
        backdropFilter: "blur(20px)",
        transition: "box-shadow 0.5s ease",
      }}
    >
      {/* Glow orb */}
      <div
        className="absolute -top-10 -left-10 w-40 h-40 rounded-full pointer-events-none"
        style={{
          background: playing
            ? "radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)",
          transition: "background 0.6s ease",
        }}
      />

      <div className="relative p-5 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          {/* Play/Pause button — never permanently disabled */}
          <button
            onClick={toggle}
            className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90"
            style={{
              background: missing
                ? "rgba(255,255,255,0.05)"
                : playing
                ? "linear-gradient(135deg, #ec4899, #a855f7)"
                : "rgba(255,255,255,0.08)",
              boxShadow: playing ? "0 0 20px rgba(236,72,153,0.4)" : "none",
            }}
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="2" y="1" width="3.5" height="12" rx="1" fill="white" />
                <rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="white" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 2L12 7L3 12V2Z" fill={missing ? "rgba(255,255,255,0.3)" : "white"} />
              </svg>
            )}
          </button>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white/90 truncate">{note.title}</p>
            <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{note.caption}</p>
          </div>
        </div>

        {/* Scrubbable Waveform + timestamp */}
        <div className="flex flex-col gap-1.5">
          <WaveformBars
            playing={playing}
            progress={progress}
            onSeek={handleSeek}
            seekRef={seekRef}
            loaded={loaded}
          />
          <div className="flex justify-between px-1">
            <span className="text-[10px] text-white/30 font-mono">{fmt(currentTime)}</span>
            <span className="text-[10px] text-white/30 font-mono">
              {loaded ? fmt(totalDuration) : "—:——"}
            </span>
          </div>
        </div>

        {/* Status hint if file is missing */}
        {missing && (
          <p className="text-[10px] text-pink-400/50 text-center -mt-1 font-mono">
            Audio file not found at {note.src}
          </p>
        )}
      </div>

      <audio ref={audioRef} preload="metadata">
        <source src={note.src} />
        <source src={note.src.replace(/\.(m4a|mp4|mp3)$/, ".mp4")} type="video/mp4" />
        <source src={note.src.replace(/\.(m4a|mp4|mp3)$/, ".m4a")} type="audio/mp4" />
      </audio>
    </motion.div>
  );
};

// ─── Obsession video card ─────────────────────────────────────
const ObsessionVideoCard = ({
  video,
  index,
  isActive,
}: {
  video: ObsessionVideo;
  index: number;
  isActive: boolean;
}) => {
  const [error, setError] = useState(false);
  const [modal, setModal] = useState(false);
  const [inView, setInView] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const thumbVideoRef = useRef<HTMLVideoElement | null>(null);

  const tryPlay = () => {
    const v = thumbVideoRef.current;
    if (!v || error || modal || !isActive) return;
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
    const el = cardRef.current;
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
    const v = thumbVideoRef.current;
    if (!v || error) return;
    if (isActive && inView && !modal) {
      tryPlay();
    } else {
      v.pause();
    }
  }, [isActive, inView, modal, error]);

  const closeModal = () => setModal(false);

  // Close modal on Escape key
  useEffect(() => {
    if (!modal) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [modal]);

  return (
    <>
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        onClick={() => !error && setModal(true)}
        className="relative rounded-2xl overflow-hidden border border-white/[0.07] cursor-pointer group pointer-events-auto"
        style={{
          background: "rgba(255,255,255,0.03)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
          aspectRatio: "9/16",
          maxHeight: 320,
        }}
        whileHover={{ scale: error ? 1 : 1.02 }}
      >
        {/* Thumbnail video (plays smoothly while visible in viewport, pauses off-screen or in modal) */}
        {!error && (
          <video
            ref={thumbVideoRef}
            src={video.src}
            className="absolute inset-0 w-full h-full object-cover"
            playsInline
            muted
            autoPlay
            loop
            preload="auto"
            onLoadedData={() => {
              if (isActive && inView && !modal) tryPlay();
            }}
            onCanPlay={() => {
              if (isActive && inView && !modal) tryPlay();
            }}
            onError={() => setError(true)}
          />
        )}

        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(9,11,26,0.92) 0%, rgba(9,11,26,0.2) 50%, transparent 100%)",
          }}
        />

        {/* Error / placeholder */}
        {error && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(168,85,247,0.15) 0%, rgba(9,11,26,0.9) 100%)",
            }}
          >
            <div className="text-4xl">🎬</div>
            <p className="text-[10px] text-white/30 text-center px-4 leading-relaxed">
              {video.src}
            </p>
          </div>
        )}

        {/* Hover play icon */}
        {!error && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(236,72,153,0.85)",
                boxShadow: "0 0 30px rgba(236,72,153,0.5)",
                backdropFilter: "blur(8px)",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M4 2L13 8L4 14V2Z" fill="white" />
              </svg>
            </div>
          </div>
        )}

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <p className="text-sm font-medium text-white/90 leading-snug">{video.title}</p>
          <p className="text-xs text-white/40 mt-0.5">{video.caption}</p>
        </div>
      </motion.div>

      {/* Full-screen modal — renders in-place, portalled via z-index */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-[999] flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.92)", backdropFilter: "blur(16px)" }}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative rounded-3xl overflow-hidden"
              style={{ maxWidth: 420, width: "90vw", maxHeight: "88vh" }}
            >
              <video
                key={video.src}
                src={video.src}
                controls
                autoPlay
                playsInline
                className="w-full object-contain rounded-3xl"
                style={{ maxHeight: "88vh", background: "#000", display: "block" }}
              />
              <button
                onClick={closeModal}
                className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white transition-[color,transform] duration-150 active:scale-95"
                style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}
                aria-label="Close video modal"
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// ─── Main Section ─────────────────────────────────────────────
export const ObsessionSection = () => {
  const cfg = siteConfig.obsession;
  const [tab, setTab] = useState<"voice" | "video">("voice");

  const tabs: { key: "voice" | "video"; label: string; icon: string }[] = [
    { key: "voice", label: cfg.voiceLabel, icon: "🎙" },
    { key: "video", label: cfg.videoLabel, icon: "🎬" },
  ];

  return (
    <section className="relative w-full py-28 px-4 sm:px-6 overflow-hidden">
      <style>{`
        @keyframes waveformPulse {
          0% { transform: scaleY(0.78); opacity: 0.72; }
          100% { transform: scaleY(1.12); opacity: 1; }
        }
      `}</style>
      {/* Background atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(236,72,153,0.06) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(168,85,247,0.07) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      <div className="relative max-w-2xl mx-auto">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-5"
        >
          <span
            className="text-[10px] tracking-[0.25em] font-medium uppercase px-4 py-1.5 rounded-full border"
            style={{
              color: "rgba(236,72,153,0.8)",
              borderColor: "rgba(236,72,153,0.2)",
              background: "rgba(236,72,153,0.06)",
            }}
          >
            {cfg.badge}
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center text-4xl sm:text-5xl font-semibold mb-3"
          style={{
            fontFamily: "var(--font-display, serif)",
            background: "linear-gradient(135deg, #fff 30%, rgba(236,72,153,0.8) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {cfg.heading}
        </motion.h2>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-center text-sm text-white/40 mb-10 max-w-sm mx-auto leading-relaxed"
        >
          {cfg.description}
        </motion.p>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="flex justify-center mb-8 pointer-events-auto"
        >
          <div
            className="flex gap-1 p-1 rounded-full border border-white/[0.07]"
            style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)" }}
          >
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className="relative px-5 py-2 rounded-full text-xs font-medium tracking-wide transition-[color,transform] duration-200 active:scale-95"
                style={{
                  color: tab === t.key ? "#fff" : "rgba(255,255,255,0.4)",
                }}
              >
                {tab === t.key && (
                  <motion.div
                    layoutId="obsession-tab-pill"
                    className="absolute inset-0 rounded-full"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(236,72,153,0.3), rgba(168,85,247,0.3))",
                      boxShadow: "0 0 16px rgba(236,72,153,0.2)",
                    }}
                    transition={{ type: "spring", stiffness: 340, damping: 28 }}
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Content panels — kept mounted in DOM so audio metadata & video preloads persist across tab switches */}
        <div>
          <div className={tab === "voice" ? "flex flex-col gap-4" : "hidden"}>
            {cfg.voices.map((note, i) => (
              <VoiceCard key={note.id} note={note} index={i} />
            ))}
          </div>

          <div className={tab === "video" ? "block" : "hidden"}>
            <div className="grid grid-cols-2 gap-4">
              {cfg.videos.map((video, i) => (
                <ObsessionVideoCard
                  key={video.id}
                  video={video}
                  index={i}
                  isActive={tab === "video"}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
