"use client";

import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { BlendFunction, KernelSize } from "postprocessing";
import { useMemo } from "react";

function isLowEnd(): boolean {
  if (typeof window === "undefined") return false;
  const cores = navigator.hardwareConcurrency || 2;
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  return isMobile || cores <= 2;
}

export const PostProcessing = () => {
  const lowEnd = useMemo(() => isLowEnd(), []);

  return (
    <EffectComposer enableNormalPass={false} multisampling={lowEnd ? 0 : 2}>
      <Bloom
        luminanceThreshold={lowEnd ? 0.35 : 0.15}
        luminanceSmoothing={0.85}
        intensity={lowEnd ? 1.2 : 2.2}         // Strong bloom = emissive materials look magical
        kernelSize={lowEnd ? KernelSize.MEDIUM : KernelSize.LARGE}
        mipmapBlur={!lowEnd}
      />
      <Vignette
        eskil={false}
        offset={0.12}
        darkness={1.05}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
};
