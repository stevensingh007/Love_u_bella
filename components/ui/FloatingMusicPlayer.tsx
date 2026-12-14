"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, SkipForward, Volume2, VolumeX, Music, Heart } from "lucide-react";
import { siteConfig } from "@/lib/config";

const tracks = siteConfig.playlist.tracks;

export const FloatingMusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = tracks[trackIndex];

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.src = currentTrack.src;
    audioRef.current.load();
    if (isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  }, [trackIndex]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const nextTrack = () => {
    setTrackIndex((prev) => (prev + 1) % tracks.length);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <>
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="metadata"
        onEnded={nextTrack}
        onError={() => setIsPlaying(false)}
      />

      <div className="fixed bottom-6 left-6 z-[75] pointer-events-auto">
        <motion.div
          layout
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="flex items-center gap-2 p-1.5 sm:p-2 rounded-full border border-pink-500/25 text-white shadow-[0_8px_30px_rgba(236,72,153,0.3)] backdrop-blur-2xl"
          style={{
            background:
              "linear-gradient(135deg, rgba(28,14,46,0.92) 0%, rgba(14,9,26,0.96) 100%)",
          }}
        >
          {/* Disc / Play Icon Button */}
          <button
            onClick={togglePlay}
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer overflow-hidden transition-transform active:scale-90"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,92,168,0.95), rgba(168,85,247,0.95))",
              boxShadow: isPlaying ? "0 0 18px rgba(255,92,168,0.6)" : "none",
            }}
            aria-label={isPlaying ? "Pause music" : "Play music"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-white fill-white" />
            ) : (
              <Play className="w-4 h-4 text-white fill-white ml-0.5" />
            )}

            {/* Subtle rotating glow ring when playing */}
            {isPlaying && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-white/30 pointer-events-none"
              />
            )}
          </button>

          {/* Equalizer Waveform Bars */}
          <div
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2.5 px-2 cursor-pointer select-none"
          >
            <div className="flex items-end gap-[2px] h-4">
              {[0.4, 0.9, 0.6, 0.75].map((h, i) => (
                <motion.span
                  key={i}
                  animate={
                    isPlaying
                      ? {
                          height: [`${h * 16}px`, `${(1 - h * 0.4) * 16}px`, `${h * 16}px`],
                        }
                      : { height: "4px" }
                  }
                  transition={{
                    repeat: Infinity,
                    duration: 0.6 + i * 0.15,
                    ease: "easeInOut",
                  }}
                  className="w-[2.5px] rounded-full bg-pink-400"
                />
              ))}
            </div>

            {/* Song title & artist */}
            <div className="max-w-[120px] sm:max-w-[170px] overflow-hidden whitespace-nowrap">
              <p className="text-xs font-medium text-white truncate font-sans">
                {currentTrack.title}
              </p>
              <p className="text-[10px] text-pink-300/70 truncate font-sans">
                {currentTrack.artist}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 pr-1.5">
            {/* Skip Track */}
            <button
              onClick={nextTrack}
              className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-90"
              aria-label="Next track"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            {/* Mute Toggle */}
            <button
              onClick={toggleMute}
              className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-90"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-pink-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
};
