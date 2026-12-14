"use client";

import { HeroSection } from "./HeroSection";
import { TimelineSection } from "./TimelineSection";
import { GallerySection } from "./GallerySection";
import { MomentsSection } from "./MomentsSection";
import { ObsessionSection } from "./ObsessionSection";
import { LettersSection } from "./LettersSection";
import { ReasonsSection } from "./ReasonsSection";
import { DistanceSection } from "./DistanceSection";
import { QuizSection } from "./QuizSection";
import { PlaylistSection } from "./PlaylistSection";
import { BucketListSection } from "./BucketListSection";
import { EndScrollPopup } from "./EndScrollPopup";
import { MagicHeartSparkles } from "./MagicHeartSparkles";
import { ScrollProgressBar } from "./ScrollProgressBar";
import { FloatingMusicPlayer } from "./FloatingMusicPlayer";
import { siteConfig } from "@/lib/config";

export const Overlay = () => {
  return (
    <div className="w-full flex flex-col pointer-events-none">
      {/* Top Reading Progress Bar */}
      <ScrollProgressBar />

      {/* Interactive Floating Magic Hearts Sparkles Canvas */}
      <MagicHeartSparkles />

      {/* Floating Romantic Music Player */}
      <FloatingMusicPlayer />
      <HeroSection />
      <QuizSection />
      <TimelineSection />
      <GallerySection />
      <MomentsSection />
      <ObsessionSection />
      <LettersSection />
      <ReasonsSection />
      <DistanceSection />
      <PlaylistSection />
      <BucketListSection />
      
      {/* Sleek Centralized Footer */}
      <footer className="w-full py-12 flex flex-col items-center justify-center border-t border-white/[0.03] bg-black/40 backdrop-blur-md pointer-events-auto">
        <p className="text-xs tracking-wider text-neutral-400 uppercase font-sans font-light">
          {siteConfig.footer.message}
        </p>
        {siteConfig.footer.showCredit && (
          <p className="text-[10px] text-neutral-600 mt-2 font-sans font-light">
            Made with Antigravity • Connected Always
          </p>
        )}
      </footer>
      
      {/* End of scroll romantic pop-up modal */}
      <EndScrollPopup />
    </div>
  );
};
