import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Points } from 'three';

interface ElectricFieldProps {
  /**
   * Center position of the effect (typically the model's position)
   */
  center?: [number, number, number];
  
  /**
   * Radius of the field around the model
   */
  radius?: number;
}

/**
 * ElectricField component:
 * - Creates a particle system that animates around the target
 * - Simple motion effect to simulate an "electric field"
 * - Particles move in swirling patterns around the hand
 */
export function ElectricField({ 
  center = [0, 0, 0], 
  radius = 2 
}: ElectricFieldProps) {
  const pointsRef = useRef<Points>(null);
  
  // Number of particles in the effect
  const particleCount = 200;
  
  /**
   * Create particle positions and velocities
   * Using useMemo so they're stable across re-renders
   */
  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Random position in a sphere around the center
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const r = radius * (0.8 + Math.random() * 0.4);
      
      positions[i3 + 0] = center[0] + r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = center[1] + r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = center[2] + r * Math.cos(phi);
      
      // Random velocity for swirling motion
      velocities[i3 + 0] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;
    }
    
    return { positions, velocities };
  }, [center, radius, particleCount]);
  
  /**
   * Animate particles each frame
   * Particles swirl around in circular/elliptical paths
   */
  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const time = state.clock.elapsedTime;
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Get current position relative to center
      const x = positions[i3 + 0] - center[0];
      const y = positions[i3 + 1] - center[1];
      const z = positions[i3 + 2] - center[2];
      
      // Calculate distance from center
      const distance = Math.sqrt(x * x + y * y + z * z);
      
      // Swirl motion: rotate around Y axis
      const angle = time * 0.5 + i * 0.1;
      const swirl = 0.01;
      
      positions[i3 + 0] += Math.cos(angle) * swirl;
      positions[i3 + 2] += Math.sin(angle) * swirl;
      
      // Add some vertical oscillation
      positions[i3 + 1] += Math.sin(time * 2 + i * 0.5) * 0.005;
      
      // Keep particles within bounds - reset if too far
      if (distance > radius * 1.5) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        const r = radius * 0.8;
        
        positions[i3 + 0] = center[0] + r * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = center[1] + r * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = center[2] + r * Math.cos(phi);
      }
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={particles.positions}
          itemSize={3}
          args={[particles.positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#00ffff"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
