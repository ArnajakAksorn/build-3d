import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { ReactNode } from 'react';

interface SceneCanvasProps {
  children: ReactNode;
}

/**
 * SceneCanvas sets up the R3F Canvas with:
 * - Perspective camera
 * - Ambient + directional lighting for good visibility
 * - OrbitControls for mouse/touch interaction
 */
export function SceneCanvas({ children }: SceneCanvasProps) {
  return (
    <Canvas
      camera={{ 
        position: [0, 0, 5], // Position camera in front of the model
        fov: 50 
      }}
      style={{ 
        width: '100%', 
        height: '100%',
        background: '#1a1a1a' 
      }}
    >
      {/* Ambient light for overall scene illumination */}
      <ambientLight intensity={0.5} />
      
      {/* Directional light to create depth and show surface details */}
      <directionalLight 
        position={[5, 5, 5]} 
        intensity={1} 
        castShadow 
      />
      
      {/* Additional fill light from the opposite side */}
      <directionalLight 
        position={[-5, -5, -5]} 
        intensity={0.3} 
      />
      
      {/* OrbitControls for rotating, panning, and zooming */}
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05}
        minDistance={0.3}
        maxDistance={10}
        zoomSpeed={1.2}
      />
      
      {/* Children components (HandModel, ElectricField, etc.) */}
      {children}
    </Canvas>
  );
}
