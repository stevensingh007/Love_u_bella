"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

// Pre-computed static positions — no Math.random() in render
const PHOTO_DATA = [
  { pos: [-2.8, 1.0, 1.3] as [number, number, number], rot: [0.1, 0.3, 0.05] as [number, number, number] },
  { pos: [-3.2, 1.6, 2.1] as [number, number, number], rot: [-0.2, 0.1, 0.1] as [number, number, number] },
  { pos: [-2.5, 2.1, 1.7] as [number, number, number], rot: [0.05, -0.2, 0.15] as [number, number, number] },
  { pos: [-3.4, 2.6, 1.2] as [number, number, number], rot: [0.2, 0.05, -0.1] as [number, number, number] },
  { pos: [-2.7, 3.1, 2.4] as [number, number, number], rot: [-0.1, 0.2, 0.2] as [number, number, number] },
];

// Fairy light positions along the top of the window frame
const FAIRY_LIGHTS = Array.from({ length: 18 }, (_, i) => ({
  x: -3.5 + i * 0.4,
  y: 3.9,
  z: -3.7,
  phase: i * 0.6,
}));

// Candle flame flicker component
const CandleFlame = ({ position }: { position: [number, number, number] }) => {
  const lightRef = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (lightRef.current) {
      // Realistic flicker using multiple sine waves at different frequencies
      const t = state.clock.elapsedTime;
      lightRef.current.intensity = 0.8 + Math.sin(t * 7.3) * 0.15 + Math.sin(t * 13.7) * 0.08;
    }
  });
  return (
    <group position={position}>
      {/* Candle body */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
        <meshStandardMaterial color="#f5e6c8" roughness={1} />
      </mesh>
      {/* Flame glow sphere */}
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial
          color="#FFD166"
          emissive="#FF8C00"
          emissiveIntensity={4}
          roughness={1}
        />
      </mesh>
      {/* Dynamic flicker light */}
      <pointLight ref={lightRef} color="#FF8C00" intensity={0.8} distance={2.5} decay={2} />
    </group>
  );
};

// Fairy light glow — tiny emissive spheres, gorgeous with bloom
const FairyLights = () => {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    // Individually twinkle each fairy light via their emissive intensity
    ref.current.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        const phase = FAIRY_LIGHTS[i]?.phase ?? 0;
        mesh.material.emissiveIntensity = 1.5 + Math.sin(t * 2.1 + phase) * 0.8;
      }
    });
  });

  const colors = ["#FFD166", "#FF5CA8", "#a080ff", "#FFD166", "#FF5CA8"];
  return (
    <group ref={ref}>
      {FAIRY_LIGHTS.map((fl, i) => (
        <mesh key={i} position={[fl.x, fl.y, fl.z]}>
          <sphereGeometry args={[0.05, 6, 6]} />
          <meshStandardMaterial
            color={colors[i % colors.length]}
            emissive={colors[i % colors.length]}
            emissiveIntensity={1.5}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
};

// Small plant in a pot
const Plant = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, -0.1, 0]}>
      <cylinderGeometry args={[0.12, 0.1, 0.2, 8]} />
      <meshStandardMaterial color="#5d3a1a" roughness={1} />
    </mesh>
    <mesh position={[0, 0.18, 0]}>
      <sphereGeometry args={[0.2, 10, 10]} />
      <meshStandardMaterial color="#2d5a1b" roughness={0.9} />
    </mesh>
    {/* Little highlight leaves */}
    <mesh position={[0.1, 0.32, 0]} rotation={[0, 0, 0.5]}>
      <sphereGeometry args={[0.09, 6, 6]} />
      <meshStandardMaterial color="#3a7a22" roughness={0.9} />
    </mesh>
  </group>
);

// Coffee mug
const Mug = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh>
      <cylinderGeometry args={[0.1, 0.09, 0.2, 12]} />
      <meshStandardMaterial color="#2a1a3e" roughness={0.5} metalness={0.1} />
    </mesh>
    {/* Liquid inside */}
    <mesh position={[0, 0.09, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.01, 12]} />
      <meshStandardMaterial color="#3d1a00" roughness={1} />
    </mesh>
    {/* Handle */}
    <mesh position={[0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <torusGeometry args={[0.06, 0.015, 6, 12, Math.PI]} />
      <meshStandardMaterial color="#2a1a3e" roughness={0.5} metalness={0.1} />
    </mesh>
    {/* Steam particles (tiny emissive spheres rising) */}
    {[0, 0.1, 0.2].map((offset, i) => (
      <mesh key={i} position={[0, 0.15 + offset * 1.5, 0]}>
        <sphereGeometry args={[0.015, 4, 4]} />
        <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.3} transparent opacity={0.6 - offset * 1.5} />
      </mesh>
    ))}
  </group>
);

// Moon visible through the window
const WindowMoon = () => (
  <group position={[0.8, 0.8, -3.8]}>
    <mesh>
      <sphereGeometry args={[0.4, 20, 20]} />
      <meshStandardMaterial
        color="#FFF5CC"
        emissive="#FFD166"
        emissiveIntensity={0.8}
        roughness={0.6}
      />
    </mesh>
    {/* Moon glow halo */}
    <mesh>
      <sphereGeometry args={[0.55, 16, 16]} />
      <meshStandardMaterial
        color="#FFD166"
        emissive="#FFD166"
        emissiveIntensity={0.15}
        transparent
        opacity={0.12}
        side={THREE.BackSide}
      />
    </mesh>
    <pointLight color="#FFE8A0" intensity={0.6} distance={8} decay={2} />
  </group>
);

// Heart pillow — a cute heart shape from two cylinders
const HeartPillow = ({ position }: { position: [number, number, number] }) => (
  <group position={position} rotation={[0, 0, Math.PI / 4]}>
    <mesh position={[-0.1, 0, 0]}>
      <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
      <meshStandardMaterial color="#FF5CA8" roughness={1} />
    </mesh>
    <mesh position={[0.1, 0, 0]}>
      <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
      <meshStandardMaterial color="#FF5CA8" roughness={1} />
    </mesh>
    <mesh position={[0, -0.12, 0]}>
      <boxGeometry args={[0.24, 0.2, 0.1]} />
      <meshStandardMaterial color="#FF5CA8" roughness={1} />
    </mesh>
  </group>
);

export const Bedroom = () => {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.06;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.35}>
      <group ref={group} dispose={null}>

        {/* Platform floor */}
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <cylinderGeometry args={[5.5, 4.5, 0.4, 24]} />
          <meshStandardMaterial color="#14102b" roughness={0.9} metalness={0.05} />
        </mesh>
        {/* Soft rug */}
        <mesh position={[0, -0.29, 0.5]} receiveShadow>
          <cylinderGeometry args={[2.2, 2.2, 0.05, 24]} />
          <meshStandardMaterial color="#3d2560" roughness={1} />
        </mesh>

        {/* ===== BED ===== */}
        <group position={[-1.2, 0.25, -0.8]}>
          {/* Bed frame */}
          <mesh castShadow receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[3.26, 0.40, 4.26]} />
            <meshStandardMaterial color="#1e1630" roughness={0.85} metalness={0.1} />
          </mesh>
          {/* Headboard */}
          <mesh position={[0, 0.65, -2.12]} castShadow>
            <boxGeometry args={[3.26, 1.3, 0.16]} />
            <meshStandardMaterial color="#2a1e4a" roughness={0.8} metalness={0.05} />
          </mesh>
          {/* Mattress — sits on top of frame with inset sides */}
          <mesh position={[0, 0.28, -0.05]} receiveShadow>
            <boxGeometry args={[3.04, 0.16, 3.96]} />
            <meshStandardMaterial color="#f5e6f0" roughness={1} />
          </mesh>
          {/* Blanket — drapes cleanly over mattress with offset boundaries to eliminate z-fighting */}
          <mesh position={[0, 0.39, 0.58]} castShadow>
            <boxGeometry args={[3.14, 0.14, 2.84]} />
            <meshStandardMaterial
              color="#5a4cee"
              roughness={0.95}
              polygonOffset
              polygonOffsetFactor={-1}
              polygonOffsetUnits={-1}
            />
          </mesh>
          {/* Blanket fold at top */}
          <mesh position={[0, 0.47, -0.82]} rotation={[0.22, 0, 0]}>
            <boxGeometry args={[3.16, 0.08, 0.5]} />
            <meshStandardMaterial
              color="#7a6cf0"
              roughness={0.9}
              polygonOffset
              polygonOffsetFactor={-2}
              polygonOffsetUnits={-2}
            />
          </mesh>
          {/* Main pillow */}
          <mesh position={[0.6, 0.46, -1.55]} castShadow>
            <boxGeometry args={[1.35, 0.20, 0.72]} />
            <meshStandardMaterial color="#FFD0E8" roughness={1} />
          </mesh>
          {/* Second pillow */}
          <mesh position={[-0.65, 0.46, -1.55]} castShadow>
            <boxGeometry args={[1.15, 0.20, 0.72]} />
            <meshStandardMaterial color="#c8aaff" roughness={1} />
          </mesh>
          {/* Heart pillow */}
          <HeartPillow position={[0, 0.50, -1.25]} />
        </group>

        {/* ===== DESK ===== */}
        <group position={[2.6, 0.5, 0.5]}>
          {/* Desk top surface */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.08, 3.0]} />
            <meshStandardMaterial color="#2a1a3e" roughness={0.6} metalness={0.15} />
          </mesh>
          {/* Legs — 2 panels */}
          <mesh position={[0, -0.65, 1.2]}>
            <boxGeometry args={[1.5, 1.2, 0.06]} />
            <meshStandardMaterial color="#1a0e2a" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.65, -1.2]}>
            <boxGeometry args={[1.5, 1.2, 0.06]} />
            <meshStandardMaterial color="#1a0e2a" roughness={0.9} />
          </mesh>

          {/* Laptop */}
          <group position={[0, 0.08, 0.2]} rotation={[0, -0.3, 0]}>
            <mesh>
              <boxGeometry args={[0.85, 0.04, 0.6]} />
              <meshStandardMaterial color="#c8c8c8" roughness={0.3} metalness={0.7} />
            </mesh>
            {/* Screen — emissive glow (beautiful + cheap) */}
            <mesh position={[0, 0.28, -0.08]} rotation={[-1.05, 0, 0]}>
              <boxGeometry args={[0.85, 0.55, 0.03]} />
              <meshStandardMaterial
                color="#050210"
                emissive="#FF5CA8"
                emissiveIntensity={0.6}
                roughness={0.1}
                metalness={0.8}
              />
            </mesh>
            {/* Screen content glow */}
            <mesh position={[0, 0.28, -0.06]} rotation={[-1.05, 0, 0]}>
              <planeGeometry args={[0.75, 0.45]} />
              <meshBasicMaterial color="#2a0a3a" />
            </mesh>
          </group>

          {/* Books stack */}
          <group position={[-0.45, 0.1, -0.9]}>
            <mesh position={[0, 0, 0]} rotation={[0, 0.1, 0]}>
              <boxGeometry args={[0.25, 0.06, 0.35]} />
              <meshStandardMaterial color="#8A2EFF" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.07, 0]} rotation={[0, -0.05, 0]}>
              <boxGeometry args={[0.22, 0.05, 0.33]} />
              <meshStandardMaterial color="#FF5CA8" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.13, 0]} rotation={[0, 0.08, 0]}>
              <boxGeometry args={[0.24, 0.05, 0.34]} />
              <meshStandardMaterial color="#FFD166" roughness={0.9} />
            </mesh>
          </group>

          {/* Mug */}
          <Mug position={[0.45, 0.13, -0.7]} />

          {/* Candles */}
          <CandleFlame position={[0.3, 0.12, 0.9]} />
          <CandleFlame position={[-0.1, 0.12, 1.1]} />

          {/* Plant on desk */}
          <Plant position={[-0.55, 0.2, 0.8]} />
        </group>

        {/* ===== WINDOW ===== */}
        <group position={[0, 2.2, -4.1]}>
          {/* Outer frame */}
          <mesh castShadow>
            <boxGeometry args={[4.2, 4.2, 0.22]} />
            <meshStandardMaterial color="#1a1030" roughness={0.8} metalness={0.1} />
          </mesh>
          {/* Window pane — dark, slightly emissive to look like night sky */}
          <mesh position={[0, 0, 0.12]}>
            <boxGeometry args={[3.8, 3.8, 0.04]} />
            <meshStandardMaterial
              color="#02010a"
              emissive="#08042a"
              emissiveIntensity={1}
              roughness={0}
              metalness={0.5}
              transparent
              opacity={0.92}
            />
          </mesh>
          {/* Cross bars */}
          <mesh position={[0, 0, 0.18]}>
            <boxGeometry args={[0.06, 3.8, 0.05]} />
            <meshStandardMaterial color="#0f0a20" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.18]}>
            <boxGeometry args={[3.8, 0.06, 0.05]} />
            <meshStandardMaterial color="#0f0a20" roughness={0.9} />
          </mesh>

          {/* Moon visible through window */}
          <WindowMoon />

          {/* Fairy lights string across the top of the window */}
          <FairyLights />

          {/* Curtains — left */}
          <mesh position={[-2.3, 0, 0.3]} rotation={[0, 0.15, 0]}>
            <boxGeometry args={[0.5, 4.2, 0.04]} />
            <meshStandardMaterial color="#3a1f5a" roughness={1} side={THREE.DoubleSide} />
          </mesh>
          {/* Curtains — right */}
          <mesh position={[2.3, 0, 0.3]} rotation={[0, -0.15, 0]}>
            <boxGeometry args={[0.5, 4.2, 0.04]} />
            <meshStandardMaterial color="#3a1f5a" roughness={1} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* ===== MOON LAMP on bedside table ===== */}
        <group position={[-3.0, 0.6, -0.5]}>
          {/* Tiny table */}
          <mesh>
            <cylinderGeometry args={[0.3, 0.28, 0.55, 12]} />
            <meshStandardMaterial color="#1a1030" roughness={0.8} />
          </mesh>
          {/* Moon lamp stand */}
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
            <meshStandardMaterial color="#888" roughness={0.4} metalness={0.8} />
          </mesh>
          {/* Moon sphere — emissive + bloom = gorgeous */}
          <mesh position={[0, 0.75, 0]}>
            <sphereGeometry args={[0.22, 20, 20]} />
            <meshStandardMaterial
              color="#FFF5CC"
              emissive="#FFD166"
              emissiveIntensity={2.5}
              roughness={0.5}
              metalness={0.0}
            />
          </mesh>
          <pointLight position={[0, 0.75, 0]} color="#FFE8A0" intensity={1.5} distance={4} decay={2} />
        </group>

        {/* ===== BOOKSHELF on wall ===== */}
        <group position={[2.0, 2.5, -3.5]}>
          <mesh>
            <boxGeometry args={[1.4, 1.8, 0.25]} />
            <meshStandardMaterial color="#1a1030" roughness={0.8} />
          </mesh>
          {/* Shelf dividers */}
          <mesh position={[0, 0, 0.13]}>
            <boxGeometry args={[1.4, 0.05, 0.05]} />
            <meshStandardMaterial color="#0f0820" roughness={0.9} />
          </mesh>
          {/* Small books on shelf */}
          {[[-0.3, 0.35], [0, 0.35], [0.3, 0.35], [-0.25, -0.3], [0.15, -0.3]].map(([x, y], i) => (
            <mesh key={i} position={[x, y, 0.1]}>
              <boxGeometry args={[0.2, 0.45, 0.12]} />
              <meshStandardMaterial
                color={["#8A2EFF", "#FF5CA8", "#FFD166", "#6A5CFF", "#FF8C69"][i]}
                roughness={0.9}
              />
            </mesh>
          ))}
        </group>

        {/* ===== FLOATING POLAROID PHOTOS ===== */}
        {PHOTO_DATA.map((data, i) => (
          <Float key={i} speed={1.2} rotationIntensity={0.4} floatIntensity={0.9} position={data.pos}>
            <group rotation={data.rot}>
              {/* White polaroid border */}
              <mesh>
                <boxGeometry args={[0.42, 0.52, 0.015]} />
                <meshStandardMaterial color="#FFF9F0" roughness={1} />
              </mesh>
              {/* Photo area with gradient color */}
              <mesh position={[0, 0.03, 0.009]}>
                <planeGeometry args={[0.34, 0.34]} />
                <meshStandardMaterial
                  color={["#3a1a60", "#1a0a40", "#2a0a30", "#0a1a40", "#1a0a20"][i]}
                  emissive={["#8A2EFF", "#6A5CFF", "#FF5CA8", "#FFD166", "#FF5CA8"][i]}
                  emissiveIntensity={0.4}
                  roughness={0.5}
                />
              </mesh>
            </group>
          </Float>
        ))}

        {/* ===== STARRY PARTICLES inside room (dust) ===== */}
        <DustParticles />

      </group>
    </Float>
  );
};

// Slow floating dust/sparkle particles inside the room for atmosphere
const DustParticles = () => {
  const ref = useRef<THREE.Points>(null);
  const count = 120;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 8;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02;
      // Gentle breathing scale
      ref.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 0.3) * 0.02);
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        color="#FFD166"
        sizeAttenuation
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
