"use client";

import { motion } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, Disc, Volume2, VolumeX, Repeat, Heart } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.playlist;
const trackList = cfg.tracks;

const formatTime = (secs: number) => {
  if (isNaN(secs) || secs < 0) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

export const PlaylistSection = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(trackList[0].durationSeconds);
  const [isLiked, setIsLiked] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = trackList[currentTrackIndex];

  // Initialize and switch audio source when track changes
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.src = currentTrack.src;
    audioRef.current.load();
    setCurrentTime(0);

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn("Autoplay prevented or interrupted:", err);
        setIsPlaying(false);
      });
    }
  }, [currentTrackIndex]);

  // Handle Play / Pause toggle
  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.error("Audio playback error:", err);
      });
    }
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % trackList.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + trackList.length) % trackList.length);
  };

  // Click on seekbar to jump in audio
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetTime = ratio * (duration || currentTrack.durationSeconds);
    audioRef.current.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  // Toggle Mute
  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Toggle Loop
  const toggleLoop = () => {
    if (!audioRef.current) return;
    audioRef.current.loop = !isLooping;
    setIsLooping(!isLooping);
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <section className="min-h-screen w-full py-32 px-4 relative z-10 pointer-events-auto flex flex-col items-center justify-center">
      {/* Hidden Native HTML5 Audio Element */}
      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="metadata"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && audioRef.current.duration) {
            setDuration(audioRef.current.duration);
          }
        }}
        onEnded={() => {
          if (!isLooping) {
            handleNext();
          }
        }}
        onError={(e) => {
          console.error("Audio element error", e);
        }}
      />

      <div className="max-w-4xl w-full text-center mb-16">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white">
          {cfg.heading}
        </h2>
        <p className="text-neutral-400 font-sans font-light max-w-md mx-auto text-sm sm:text-base">
          {cfg.description}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card p-6 sm:p-8 rounded-3xl w-full max-w-md flex flex-col items-center shadow-[0_15px_45px_rgba(0,0,0,0.5)] border border-white/[0.05] relative overflow-hidden"
      >
        {/* Ambient background glows */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>

        {/* Vinyl Turntable Display */}
        <div className="relative w-48 h-48 sm:w-52 sm:h-52 mb-6 select-none flex items-center justify-center">
          {/* Tone Arm / Needle */}
          <div
            className="absolute top-0 right-8 z-30 origin-top-right transition-transform duration-700"
            style={{
              transform: isPlaying ? "rotate(16deg)" : "rotate(-10deg)",
            }}
          >
            <svg width="40" height="100" viewBox="0 0 40 100" fill="none">
              <path d="M35 10 L30 10 L15 50 L18 80 L14 85" stroke="#888" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="10" y="80" width="8" height="10" rx="1" fill="#444" transform="rotate(10 14 85)" />
              <circle cx="35" cy="10" r="4" fill="#666" />
            </svg>
          </div>

          {/* Vinyl Body */}
          <motion.div
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-[#0a0a0d] border-[5px] border-neutral-900 shadow-2xl flex items-center justify-center relative overflow-hidden"
            style={{
              boxShadow: "0 10px 40px rgba(0,0,0,0.6), inset 0 0 20px rgba(255,255,255,0.05)",
            }}
          >
            {/* Vinyl grooves */}
            <div className="absolute inset-2 rounded-full border border-neutral-800/40"></div>
            <div className="absolute inset-6 rounded-full border border-neutral-800/40"></div>
            <div className="absolute inset-10 rounded-full border border-neutral-800/40"></div>
            <div className="absolute inset-14 rounded-full border border-neutral-800/40"></div>

            {/* Center Album Label */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-accent via-primary to-gold p-0.5 flex items-center justify-center shadow-lg">
              <div className="w-full h-full rounded-full bg-[#0d0d11] flex items-center justify-center relative">
                <div className="w-3.5 h-3.5 bg-neutral-950 rounded-full border border-neutral-800"></div>
              </div>
            </div>
          </motion.div>

          <Disc
            className={`absolute -bottom-2 -right-2 w-10 h-10 text-white/5 ${isPlaying ? "animate-spin" : ""}`}
            style={{ animationDuration: "8s" }}
          />
        </div>

        {/* Track Title Info */}
        <div className="text-center w-full mb-6 relative z-10">
          <div className="flex items-center justify-center gap-3 mb-1">
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight truncate max-w-[280px]">
              {currentTrack.title}
            </h3>
            <button
              onClick={() => setIsLiked(!isLiked)}
              className="p-1 hover:scale-110 transition-transform active:scale-95"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  isLiked ? "text-accent fill-accent" : "text-neutral-500 hover:text-neutral-300"
                }`}
              />
            </button>
          </div>
          <p className="text-sm text-neutral-400 font-sans">{currentTrack.artist}</p>
        </div>

        {/* Progress Slider bar (Seekable) */}
        <div className="w-full mb-6 font-sans">
          <div
            onClick={handleSeek}
            className="w-full h-2 bg-white/10 rounded-full relative mb-2.5 overflow-hidden cursor-pointer hover:bg-white/15 transition-colors"
          >
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-150"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-neutral-400 font-mono">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Media Controls Dashboard */}
        <div className="flex items-center justify-between w-full px-2 mb-6 relative z-10">
          <button
            onClick={toggleLoop}
            className={`p-2 transition-colors ${isLooping ? "text-accent" : "text-neutral-500 hover:text-white"}`}
            title={isLooping ? "Looping active" : "Enable loop"}
          >
            <Repeat className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-6">
            <button
              onClick={handlePrev}
              className="p-2.5 text-neutral-300 hover:text-white transition-colors active:scale-95 transform"
              title="Previous song"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>
            <button
              onClick={togglePlayPause}
              className="p-4 bg-white text-black rounded-full hover:scale-105 transition-transform shadow-lg active:scale-95 flex items-center justify-center cursor-pointer"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current pl-0.5" />
              )}
            </button>
            <button
              onClick={handleNext}
              className="p-2.5 text-neutral-300 hover:text-white transition-colors active:scale-95 transform"
              title="Next song"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>
          </div>

          <button
            onClick={toggleMute}
            className={`p-2 transition-colors ${isMuted ? "text-accent" : "text-neutral-500 hover:text-white"}`}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Clean Tracklist Selector */}
        <div className="w-full flex flex-col gap-1.5 border-t border-white/[0.05] pt-4 mb-4">
          {trackList.map((track, i) => (
            <button
              key={i}
              onClick={() => {
                setCurrentTrackIndex(i);
                setIsPlaying(true);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all ${
                i === currentTrackIndex
                  ? "bg-white/[0.08] border border-white/10"
                  : "hover:bg-white/[0.03] border border-transparent"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                  i === currentTrackIndex ? "bg-accent" : "bg-white/10"
                }`}
              >
                {i === currentTrackIndex && isPlaying ? (
                  <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                ) : (
                  <Play className="w-2.5 h-2.5 text-white fill-white pl-0.5" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs sm:text-sm font-medium truncate ${
                    i === currentTrackIndex ? "text-white" : "text-neutral-300"
                  }`}
                >
                  {track.title}
                </p>
                <p className="text-[11px] text-neutral-500 truncate">{track.artist}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Fluid Visualizer bars (reacts to real playing state) */}
        <div className="w-full flex justify-center items-end gap-1 h-8 opacity-40 select-none">
          {[...Array(19)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                height: isPlaying
                  ? [
                      `${Math.max(12, Math.sin(i + 1) * 70 + 30)}%`,
                      `${Math.max(12, Math.cos(i * 2) * 80 + 20)}%`,
                      `${Math.max(12, Math.sin(i * 0.5) * 60 + 40)}%`,
                      `${Math.max(12, Math.sin(i + 1) * 70 + 30)}%`,
                    ]
                  : "15%",
              }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.04,
              }}
              className="w-1.5 bg-gradient-to-t from-primary to-accent rounded-t-[1px]"
              style={{ height: "15%" }}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
};
