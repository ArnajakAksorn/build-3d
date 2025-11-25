import { useRef, useEffect, useState, useMemo } from 'react';
import type { Mesh, Group } from 'three';
import * as THREE from 'three';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { useSelectionStore } from '../../state/selectionStore';
import type { ThreeEvent } from '@react-three/fiber';
import { PartLabel } from './PartLabel';

/**
 * HandModel component:
 * - Loads OBJ file with MTL materials and textures
 * - Creates invisible hit-zones for each finger and palm
 * - Handles click events for part-level selection
 * - Highlights selected parts (emissive material)
 * - Centers and scales the model to fit in view
 */

// Debug flag: set to true to visualize hit-zones
const DEBUG_HITZONES = true;

export function HandModel() {
  const groupRef = useRef<Group>(null);
  const hitZonesRef = useRef<Group>(null);
  const [model, setModel] = useState<Group | null>(null);
  const { selectedElement, selectedPartId, selectPart } = useSelectionStore();
  
  const isSelected = selectedElement === 'Hand';
  
  /**
   * Define hit-zone positions relative to the hand model
   * These coordinates are based on the OBJ file analysis:
   * - Model scale: 0.01 (applied in loader)
   * - Original bounds: X(-3.3 to 9.9), Y(-4.1 to 3.8), Z(0.2 to 20.4)
   * - Scaled bounds: X(-0.033 to 0.099), Y(-0.041 to 0.038), Z(0.002 to 0.204)
   */
  const hitZoneConfig = useMemo(() => [
    // Thumb tip (on the side, pointing up)
    { 
      id: 'thumb', 
      position: new THREE.Vector3(0.08, 0.015, 0.12),
      radius: 0.015
    },
    // Index finger tip (pointing forward/up)
    { 
      id: 'index', 
      position: new THREE.Vector3(0.02, 0.03, 0.19),
      radius: 0.012
    },
    // Middle finger tip (center, longest)
    { 
      id: 'middle', 
      position: new THREE.Vector3(-0.005, 0.025, 0.20),
      radius: 0.012
    },
    // Ring finger tip
    { 
      id: 'ring', 
      position: new THREE.Vector3(-0.03, 0.02, 0.18),
      radius: 0.012
    },
    // Pinky finger tip (smallest)
    { 
      id: 'pinky', 
      position: new THREE.Vector3(-0.045, 0.01, 0.15),
      radius: 0.010
    },
    // Palm center
    { 
      id: 'palm', 
      position: new THREE.Vector3(0.01, -0.005, 0.08),
      radius: 0.025
    }
  ], []);
  
  /**
   * Load the OBJ model with MTL materials
   * Note: We're using the manual loading approach to ensure MTL and textures work correctly
   */
  useEffect(() => {
    const mtlLoader = new MTLLoader();
    const objLoader = new OBJLoader();
    
    // First load the materials
    mtlLoader.load(
      '/models/hand/Blank.mtl',
      (materials) => {
        materials.preload();
        objLoader.setMaterials(materials);
        
        // Then load the OBJ with materials applied
        objLoader.load(
          '/models/hand/16834_hand_v1_NEW.obj',
          (object) => {
            // Center the model
            object.position.set(0, 0, 0);
            
            // Scale down if needed (adjust this value based on your model size)
            // Most 3D scans are quite large, so we scale to fit nicely in view
            const scale = 0.01; // Adjust as needed when you test
            object.scale.set(scale, scale, scale);
            
            console.log('✅ Hand model loaded successfully');
            console.log('Model children count:', object.children.length);
            console.log('Model bounds:', object);
            
            setModel(object);
          },
          (progress) => {
            console.log('Loading OBJ:', (progress.loaded / progress.total) * 100, '%');
          },
          (error) => {
            console.error('Error loading OBJ:', error);
          }
        );
      },
      undefined,
      (error) => {
        console.error('Error loading MTL:', error);
      }
    );
  }, []);
  
  /**
   * Create hit-zones after model is loaded
   * Hit-zones are invisible spheres that detect clicks on specific parts
   */
  useEffect(() => {
    if (!model || !hitZonesRef.current) return;
    
    // Clear existing hit-zones
    while (hitZonesRef.current.children.length > 0) {
      hitZonesRef.current.remove(hitZonesRef.current.children[0]);
    }
    
    // Create a hit-zone for each hand part
    hitZoneConfig.forEach(config => {
      const geometry = new THREE.SphereGeometry(config.radius, 16, 16);
      const material = new THREE.MeshBasicMaterial({
        color: DEBUG_HITZONES ? 0xff0000 : 0xffffff,
        transparent: true,
        opacity: DEBUG_HITZONES ? 0.5 : 0, // Invisible by default, visible in debug mode
        depthTest: false
      });
      
      const hitZone = new THREE.Mesh(geometry, material);
      hitZone.position.copy(config.position);
      
      // Store part ID in userData for raycasting detection
      hitZone.userData.partId = config.id;
      hitZone.userData.isHitZone = true;
      
      // Make hit-zone interactive
      hitZone.raycast = THREE.Mesh.prototype.raycast;
      
      hitZonesRef.current!.add(hitZone);
    });
    
    console.log('✅ Created', hitZoneConfig.length, 'hit-zones');
    console.log('Hit-zones group children:', hitZonesRef.current.children.length);
  }, [model, hitZoneConfig]);
  
  /**
   * Update material properties when selection state changes
   */
  useEffect(() => {
    if (!model) return;
    
    model.traverse((child) => {
      if ((child as Mesh).isMesh) {
        const mesh = child as Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat: any) => {
            if (mat.emissive) {
              mat.emissive.set(isSelected ? '#4488ff' : '#000000');
              mat.emissiveIntensity = isSelected ? 0.3 : 0;
            }
          });
        } else if (mesh.material) {
          const mat: any = mesh.material;
          if (mat.emissive) {
            mat.emissive.set(isSelected ? '#4488ff' : '#000000');
            mat.emissiveIntensity = isSelected ? 0.3 : 0;
          }
        }
      }
    });
  }, [isSelected, model]);
  
  /**
   * Handle click on the model or hit-zones
   * Priority: hit-zones first, then general hand selection
   */
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    
    console.log('🖱️ Click detected! Intersections:', event.intersections.length);
    
    // Check if we hit a specific part's hit-zone
    const intersections = event.intersections;
    
    for (const intersection of intersections) {
      console.log('  - Object:', intersection.object.type, 'userData:', intersection.object.userData);
      
      if (intersection.object.userData.isHitZone) {
        const partId = intersection.object.userData.partId;
        console.log('✅ Hit-zone clicked:', partId);
        // Toggle: if already selected, deselect; otherwise select
        selectPart(selectedPartId === partId ? null : partId);
        return;
      }
    }
    
    console.log('ℹ️ No hit-zone clicked, deselecting part');
    // If no hit-zone was clicked, toggle general hand selection
    selectPart(null); // Deselect any part
  };
  
  
  if (!model) {
    return null; // Or show a loading indicator
  }
  
  // Find the position for the selected part label
  const selectedPartPosition = selectedPartId 
    ? hitZoneConfig.find(c => c.id === selectedPartId)?.position 
    : null;
  
  return (
    <group ref={groupRef} onClick={handleClick}>
      {/* The actual hand model */}
      <primitive 
        object={model}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          document.body.style.cursor = 'default';
        }}
      />
      
      {/* Invisible hit-zones for finger and palm detection */}
      {hitZonesRef.current && <primitive object={hitZonesRef.current} />}
      
      {/* 3D label for selected part */}
      {selectedPartId && selectedPartPosition && (
        <PartLabel partId={selectedPartId} position={selectedPartPosition} />
      )}
    </group>
  );
}
