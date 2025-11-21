import { useRef, useEffect, useState } from 'react';
import type { Mesh, Group } from 'three';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { useSelectionStore } from '../../state/selectionStore';
import type { ThreeEvent } from '@react-three/fiber';

/**
 * HandModel component:
 * - Loads OBJ file with MTL materials and textures
 * - Handles click events for selection
 * - Highlights when selected (emissive material)
 * - Centers and scales the model to fit in view
 */
export function HandModel() {
  const groupRef = useRef<Group>(null);
  const [model, setModel] = useState<Group | null>(null);
  const { selectedElement, selectElement } = useSelectionStore();
  
  const isSelected = selectedElement === 'Hand';
  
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
   * Handle click on the model to toggle selection
   */
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    selectElement(isSelected ? null : 'Hand');
  };
  
  if (!model) {
    return null; // Or show a loading indicator
  }
  
  return (
    <group ref={groupRef}>
      <primitive 
        object={model} 
        onClick={handleClick}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          document.body.style.cursor = 'default';
        }}
      />
    </group>
  );
}
