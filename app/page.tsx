"use client";

import dynamic from "next/dynamic";
import { LenisScroll } from "@/components/ui/LenisScroll";
import { Overlay } from "@/components/ui/Overlay";
import { SceneErrorBoundary } from "@/components/canvas/SceneErrorBoundary";

// Dynamically import Canvas to avoid SSR issues with Three.js
const Scene = dynamic(() => import("@/components/canvas/Scene"), {
  ssr: false,
  loading: () => null,
});

export default function Home() {

  return (
    <main className="relative min-h-screen w-full">
      <LenisScroll>
        {/* Fixed 3D Canvas Background with WebGL safety fallback */}
        <div className="fixed inset-0 z-0">
          <SceneErrorBoundary>
            <Scene />
          </SceneErrorBoundary>
        </div>
        
        {/* HTML UI Overlay that scrolls */}
        <div className="relative z-10 w-full flex flex-col">
          <Overlay />
        </div>
      </LenisScroll>
    </main>
  );
}
