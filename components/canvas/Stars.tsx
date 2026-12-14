"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function getStarCount(): number {
  if (typeof window === "undefined") return 2000;
  const cores = navigator.hardwareConcurrency || 2;
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  if (isMobile || cores <= 2) return 1000;
  if (cores <= 4) return 2000;
  return 3000;
}

export const Stars = () => {
  const points = useRef<THREE.Points>(null);
  // Second points layer — larger, fewer, with different color to add depth
  const glowPoints = useRef<THREE.Points>(null);
  const count = useMemo(() => getStarCount(), []);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color("#FFD166"),
      new THREE.Color("#a080ff"),
      new THREE.Color("#FF5CA8"),
      new THREE.Color("#ffffff"),
      new THREE.Color("#80cfff"),
    ];

    for (let i = 0; i < count; i++) {
      const dist = Math.random() * 55 + 12;
      const theta = THREE.MathUtils.randFloatSpread(360);
      const phi = THREE.MathUtils.randFloatSpread(360);

      positions[i * 3]     = dist * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = dist * Math.sin(theta) * Math.sin(phi);
      positions[i * 3 + 2] = dist * Math.cos(theta);

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3]     = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions, colors };
  }, [count]);

  // Fewer, larger glowing "hero" stars
  const glowData = useMemo(() => {
    const n = Math.floor(count / 10);
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const dist = Math.random() * 40 + 15;
      const theta = THREE.MathUtils.randFloatSpread(360);
      const phi = THREE.MathUtils.randFloatSpread(360);
      pos[i * 3]     = dist * Math.sin(theta) * Math.cos(phi);
      pos[i * 3 + 1] = dist * Math.sin(theta) * Math.sin(phi);
      pos[i * 3 + 2] = dist * Math.cos(theta);
    }
    return { pos, n };
  }, [count]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (points.current) {
      points.current.rotation.y = t * 0.012;
      points.current.rotation.x = t * 0.007;
    }
    if (glowPoints.current) {
      glowPoints.current.rotation.y = t * 0.015;
      glowPoints.current.rotation.x = -t * 0.008;
    }
  });

  return (
    <>
      {/* Regular small stars */}
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={0.07}
          vertexColors
          sizeAttenuation
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Large glowing hero stars — bloom makes these look spectacular */}
      <points ref={glowPoints}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={glowData.n} array={glowData.pos} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={0.22}
          color="#FFD166"
          sizeAttenuation
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
};
