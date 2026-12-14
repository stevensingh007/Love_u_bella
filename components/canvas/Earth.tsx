"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const Earth = () => {
  const earthRef = useRef<THREE.Group>(null);
  const flightPathRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (earthRef.current) {
      earthRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <group ref={earthRef}>
      {/* Procedural Earth Sphere */}
      <mesh>
        <sphereGeometry args={[5, 64, 64]} />
        <meshStandardMaterial 
          color="#0a192f" 
          roughness={0.7} 
          metalness={0.2} 
          wireframe={true} // Stylized wireframe earth to match theme
          transparent
          opacity={0.3}
        />
      </mesh>
      
      {/* Solid inner core for depth */}
      <mesh>
        <sphereGeometry args={[4.9, 32, 32]} />
        <meshBasicMaterial color="#090B1A" />
      </mesh>

      {/* Location Marker 1 */}
      <group position={[0, 5, 0]}>
        <mesh>
          <coneGeometry args={[0.2, 0.5, 16]} />
          <meshBasicMaterial color="#FF5CA8" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color="#FF5CA8" />
        </mesh>
      </group>

      {/* Location Marker 2 */}
      <group position={[3.5, 3.5, 0]} rotation={[0, 0, -Math.PI/4]}>
        <mesh>
          <coneGeometry args={[0.2, 0.5, 16]} />
          <meshBasicMaterial color="#6A5CFF" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color="#6A5CFF" />
        </mesh>
      </group>

      {/* Flight Path Arc (Procedural) */}
      <mesh ref={flightPathRef}>
        <torusGeometry args={[5.2, 0.02, 16, 100, Math.PI / 4]} />
        <meshBasicMaterial color="#FFD166" />
      </mesh>
      
      {/* Little airplane */}
      <mesh position={[3.6, 3.8, 0]} rotation={[0, 0, -Math.PI/4]}>
         <boxGeometry args={[0.3, 0.1, 0.1]} />
         <meshBasicMaterial color="#fff" />
      </mesh>
    </group>
  );
};
