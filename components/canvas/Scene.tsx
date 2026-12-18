"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { Bedroom } from "./Bedroom";
import { Stars } from "./Stars";
import { Earth } from "./Earth";
import { Aurora } from "./Aurora";
import { PostProcessing } from "./PostProcessing";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

const CameraController = () => {
  const cameraGroup = useRef<THREE.Group>(null);
  const smoothScroll = useRef(0);
  const mouse = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!cameraGroup.current) return;

    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
    const rawProgress = Math.min(1, Math.max(0, scrollY / maxScroll));

    smoothScroll.current = THREE.MathUtils.lerp(smoothScroll.current, rawProgress, 0.055);
    mouse.current.x = THREE.MathUtils.lerp(mouse.current.x, state.mouse.x * 0.4, 0.04);
    mouse.current.y = THREE.MathUtils.lerp(mouse.current.y, state.mouse.y * 0.4, 0.04);

    // Cinematic camera path — arcs gently as it moves through the scene
    const p = smoothScroll.current;
    cameraGroup.current.position.z = THREE.MathUtils.lerp(13, -9, p);
    cameraGroup.current.position.y = THREE.MathUtils.lerp(1.5, -4, p);
    cameraGroup.current.position.x = Math.sin(p * Math.PI) * 1.2;

    // Subtle idle float even when not scrolling
    const idle = state.clock.elapsedTime;
    cameraGroup.current.position.y += Math.sin(idle * 0.4) * 0.04;

    cameraGroup.current.rotation.x = THREE.MathUtils.lerp(cameraGroup.current.rotation.x, -mouse.current.y * 0.15, 0.04);
    cameraGroup.current.rotation.y = THREE.MathUtils.lerp(cameraGroup.current.rotation.y, -mouse.current.x * 0.15, 0.04);
  });

  return (
    <group ref={cameraGroup}>
      <PerspectiveCamera makeDefault position={[0, 0, 0]} fov={52} near={0.1} far={120} />
    </group>
  );
};

export default function Scene() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <Canvas
      shadows="soft"             // Soft shadows — beautiful, optimised vs hard shadows
      dpr={[1, 1.5]}             // Cap DPR for smoother frame rate on high-DPI displays
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
        logarithmicDepthBuffer: false,
        toneMapping: THREE.ACESFilmicToneMapping,  // Cinematic tone mapping
        toneMappingExposure: 1.2,
      }}
      frameloop={isVisible ? "always" : "demand"}
      performance={{ min: 0.6 }}  // Auto-degrades DPR if FPS drops below ~36
    >
      <color attach="background" args={["#04030f"]} />
      <fog attach="fog" args={["#0a0520", 18, 60]} />

      {/* Ambient — very low, sets the dark base tone */}
      <ambientLight intensity={0.08} />

      {/* Key light — cool purple from above-left */}
      <directionalLight
        position={[-8, 10, 6]}
        intensity={0.6}
        color="#a080ff"
        castShadow
        shadow-mapSize={[512, 512]}   // Reduced shadow map (was 1024 default) — 4x cheaper
        shadow-camera-near={0.1}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.001}
      />

      {/* Fill light — warm pink from the right */}
      <pointLight position={[8, 3, 4]} intensity={0.8} color="#FF5CA8" distance={20} decay={2} />

      <Suspense fallback={null}>
        <CameraController />
        <Aurora />

        <group position={[0, -2, 0]}>
          <Bedroom />
        </group>

        <group position={[0, -18, -12]}>
          <Earth />
        </group>

        <Stars />

        <PostProcessing />
      </Suspense>
    </Canvas>
  );
}
