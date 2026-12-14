"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Aurora/Nebula background — large semi-transparent glowing planes that drift slowly
// These cost almost nothing but create a massive visual impact with bloom
export const Aurora = () => {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime * 0.08;
    group.current.rotation.z = Math.sin(t) * 0.04;
    group.current.rotation.x = Math.cos(t * 0.7) * 0.03;
  });

  return (
    <group ref={group} position={[0, 0, -25]}>
      {/* Purple aurora band */}
      <mesh position={[-5, 8, 0]} rotation={[0, 0, 0.3]}>
        <planeGeometry args={[30, 10]} />
        <meshBasicMaterial
          color="#4a1a8a"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Pink aurora band */}
      <mesh position={[4, 5, 2]} rotation={[0, 0, -0.2]}>
        <planeGeometry args={[25, 8]} />
        <meshBasicMaterial
          color="#8a1a4a"
          transparent
          opacity={0.10}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Blue deep nebula */}
      <mesh position={[-3, -4, -5]} rotation={[0.2, 0, 0.15]}>
        <planeGeometry args={[35, 15]} />
        <meshBasicMaterial
          color="#0a1a6a"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Warm orange glow at bottom */}
      <mesh position={[2, -8, 3]} rotation={[-0.1, 0, 0.1]}>
        <planeGeometry args={[20, 8]} />
        <meshBasicMaterial
          color="#4a2a0a"
          transparent
          opacity={0.09}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
