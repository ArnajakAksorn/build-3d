import { Html } from '@react-three/drei';
import { getHandPart } from '../../data/handParts';
import * as THREE from 'three';

/**
 * PartLabel component:
 * - Displays a 3D label with Thai and English name when a part is selected
 * - Shows a glowing sphere marker at the selected position
 */

interface PartLabelProps {
  partId: string;
  position: THREE.Vector3;
}

export function PartLabel({ partId, position }: PartLabelProps) {
  const part = getHandPart(partId);
  
  if (!part) return null;
  
  return (
    <group position={position}>
      {/* Glowing sphere marker */}
      <mesh>
        <sphereGeometry args={[0.008, 16, 16]} />
        <meshBasicMaterial color="#ffaa00" transparent opacity={0.8} />
      </mesh>
      
      {/* Outer glow effect */}
      <mesh>
        <sphereGeometry args={[0.012, 16, 16]} />
        <meshBasicMaterial 
          color="#ffaa00" 
          transparent 
          opacity={0.3}
          depthTest={false}
        />
      </mesh>
      
      {/* HTML label */}
      <Html
        position={[0, 0.03, 0]}
        center
        distanceFactor={0.15}
        style={{
          background: 'rgba(0, 0, 0, 0.8)',
          color: 'white',
          padding: '8px 12px',
          borderRadius: '6px',
          fontSize: '14px',
          fontWeight: 'bold',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          userSelect: 'none',
          border: '2px solid #ffaa00',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div>{part.labelTh}</div>
          <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '2px' }}>
            {part.labelEn}
          </div>
        </div>
      </Html>
    </group>
  );
}
