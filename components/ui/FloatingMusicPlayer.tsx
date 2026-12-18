"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, SkipForward, Volume2, VolumeX, ChevronRight, ChevronLeft } from "lucide-react";
import { siteConfig } from "@/lib/config";

const tracks = siteConfig.playlist.tracks;

// ─── Shared Module-Level Audio Controller ─────────────────────
// Single HTMLAudioElement & state shared between FloatingMusicPlayer
// and PlaylistSection so both stay in sync and only one track plays.
export interface MusicPlayerState {
  isPlaying: boolean;
  trackIndex: number;
  currentTime: number;
  duration: number;
  isMuted: boolean;
  isLooping: boolean;
}

type Listener = (state: MusicPlayerState) => void;

const listeners = new Set<Listener>();
let audioEl: HTMLAudioElement | null = null;
let state: MusicPlayerState = {
  isPlaying: false,
  trackIndex: 0,
  currentTime: 0,
  duration: tracks[0]?.durationSeconds ?? 0,
  isMuted: false,
  isLooping: false,
};

const emit = () => {
  const snapshot = { ...state };
  listeners.forEach((fn) => fn(snapshot));
};

const updateState = (patch: Partial<MusicPlayerState>) => {
  state = { ...state, ...patch };
  emit();
};

const ensureAudio = (): HTMLAudioElement | null => {
  if (typeof window === "undefined") return null;
  if (!audioEl) {
    audioEl = new Audio(tracks[state.trackIndex].src);
    audioEl.preload = "metadata";
    audioEl.muted = state.isMuted;
    audioEl.loop = state.isLooping;

    audioEl.addEventListener("timeupdate", () => {
      if (audioEl) {
        updateState({ currentTime: audioEl.currentTime });
      }
    });

    audioEl.addEventListener("loadedmetadata", () => {
      if (audioEl && audioEl.duration && isFinite(audioEl.duration)) {
        updateState({ duration: audioEl.duration });
      }
    });

    audioEl.addEventListener("ended", () => {
      if (!state.isLooping) {
        musicController.nextTrack();
      }
    });

    audioEl.addEventListener("error", () => {
      updateState({ isPlaying: false });
    });
  }
  return audioEl;
};

export const musicController = {
  getState: (): MusicPlayerState => ({ ...state }),

  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  togglePlay: () => {
    const audio = ensureAudio();
    if (!audio) return;
    if (state.isPlaying) {
      audio.pause();
      updateState({ isPlaying: false });
    } else {
      audio
        .play()
        .then(() => updateState({ isPlaying: true }))
        .catch(() => updateState({ isPlaying: false }));
    }
  },

  selectTrack: (index: number, forcePlay?: boolean) => {
    const safeIndex = ((index % tracks.length) + tracks.length) % tracks.length;
    const shouldPlay = forcePlay ?? state.isPlaying;
    const audio = ensureAudio();

    updateState({
      trackIndex: safeIndex,
      currentTime: 0,
      duration: tracks[safeIndex].durationSeconds,
      isPlaying: shouldPlay,
    });

    if (!audio) return;
    audio.src = tracks[safeIndex].src;
    audio.load();
    audio.muted = state.isMuted;
    audio.loop = state.isLooping;

    if (shouldPlay) {
      audio
        .play()
        .then(() => updateState({ isPlaying: true }))
        .catch(() => updateState({ isPlaying: false }));
    }
  },

  nextTrack: () => {
    musicController.selectTrack(state.trackIndex + 1);
  },

  prevTrack: () => {
    musicController.selectTrack(state.trackIndex - 1);
  },

  seek: (targetTime: number) => {
    const audio = ensureAudio();
    if (!audio) return;
    audio.currentTime = targetTime;
    updateState({ currentTime: targetTime });
  },

  toggleMute: () => {
    const audio = ensureAudio();
    const nextMuted = !state.isMuted;
    if (audio) audio.muted = nextMuted;
    updateState({ isMuted: nextMuted });
  },

  toggleLoop: () => {
    const audio = ensureAudio();
    const nextLoop = !state.isLooping;
    if (audio) audio.loop = nextLoop;
    updateState({ isLooping: nextLoop });
  },
};

// ─── Floating Music Player Component ──────────────────────────
export const FloatingMusicPlayer = () => {
  const [playerState, setPlayerState] = useState<MusicPlayerState>(() =>
    musicController.getState()
  );
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setPlayerState(musicController.getState());
    return musicController.subscribe(setPlayerState);
  }, []);

  const { isPlaying, trackIndex, isMuted } = playerState;
  const currentTrack = tracks[trackIndex];

  return (
    <div className="fixed bottom-4 left-4 z-[75] pointer-events-auto">
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="flex items-center gap-1.5 p-1.5 rounded-full border border-pink-500/25 text-white shadow-[0_8px_30px_rgba(236,72,153,0.3)] backdrop-blur-2xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(28,14,46,0.92) 0%, rgba(14,9,26,0.96) 100%)",
        }}
      >
        {/* Disc / Play Icon Button */}
        <button
          onClick={musicController.togglePlay}
          className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer overflow-hidden transition-transform active:scale-90"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,92,168,0.95), rgba(168,85,247,0.95))",
            boxShadow: isPlaying ? "0 0 16px rgba(255,92,168,0.6)" : "none",
          }}
          aria-label={isPlaying ? "Pause music" : "Play music"}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 text-white fill-white" />
          ) : (
            <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
          )}

          {isPlaying && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-white/30 pointer-events-none"
            />
          )}
        </button>

        {/* Equalizer Bars + Expand/Collapse Trigger */}
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex items-center gap-1.5 px-1.5 py-1 rounded-full hover:bg-white/5 transition-colors cursor-pointer select-none"
          aria-label={isExpanded ? "Collapse music player" : "Expand music player"}
          title={isExpanded ? "Collapse" : `${currentTrack.title} — Click to expand`}
        >
          <div className="flex items-end gap-[2px] h-3.5">
            {[0.4, 0.9, 0.6, 0.75].map((h, i) => (
              <motion.span
                key={i}
                animate={
                  isPlaying
                    ? {
                        height: [`${h * 14}px`, `${(1 - h * 0.4) * 14}px`, `${h * 14}px`],
                      }
                    : { height: "3.5px" }
                }
                transition={{
                  repeat: Infinity,
                  duration: 0.6 + i * 0.15,
                  ease: "easeInOut",
                }}
                className="w-[2px] rounded-full bg-pink-400"
              />
            ))}
          </div>

          {!isExpanded && <ChevronRight className="w-3.5 h-3.5 text-pink-300/70" />}
        </button>

        {/* Expanded Track Info & Controls */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-1.5 overflow-hidden"
            >
              <div className="max-w-[130px] sm:max-w-[165px] overflow-hidden whitespace-nowrap pr-1">
                <p className="text-xs font-medium text-white truncate font-sans">
                  {currentTrack.title}
                </p>
                <p className="text-[10px] text-pink-300/70 truncate font-sans">
                  {currentTrack.artist}
                </p>
              </div>

              <button
                onClick={musicController.nextTrack}
                className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-90 shrink-0"
                aria-label="Next track"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={musicController.toggleMute}
                className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-90 shrink-0"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-pink-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                onClick={() => setIsExpanded(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors active:scale-90 shrink-0"
                aria-label="Collapse music player"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
