# 3D Hand Demo – Advanced Interaction Upgrade

## Overview

This project has been upgraded with advanced interaction features that enable per-part detection and selection of individual fingers and palm regions. Users can now click on specific parts of the hand to see detailed information in both Thai and English.

## Key Features

### 1. **Enhanced Zoom Controls** ✨
- **Closer zoom-in**: `minDistance: 0.3` (from 2.0)
- **Further zoom-out**: `maxDistance: 10`
- **Faster zoom speed**: `zoomSpeed: 1.2`
- Allows detailed inspection of finger details and textures

### 2. **Per-Part Detection** 🎯
Six clickable regions with bilingual labels:
- **นิ้วโป้ง** (Thumb)
- **นิ้วชี้** (Index finger)
- **นิ้วกลาง** (Middle finger)
- **นิ้วนาง** (Ring finger)
- **นิ้วก้อย** (Little finger)
- **ฝ่ามือ / ลายมือ** (Palm)

### 3. **3D Label Markers** 🏷️
When a part is selected:
- Glowing orange sphere appears at the selection point
- Floating label shows Thai name (primary) and English name (secondary)
- Smooth animations and semi-transparent styling
- Label follows camera rotation for optimal readability

### 4. **Architecture Highlights** 🏗️
- **Modular design**: Easy to extend to other body parts
- **Data-driven approach**: Parts defined in `handParts.ts`
- **Invisible hit-zones**: Spherical collision detection volumes
- **Raycasting priority**: Hit-zones checked first, then general model
- **State management**: Zustand store for selection state

---

## File Structure

```
src/
├── components/
│   ├── 3d/
│   │   ├── HandModel.tsx        ← Main model with hit-zones & raycasting
│   │   ├── PartLabel.tsx        ← 3D label marker component (NEW)
│   │   ├── SceneCanvas.tsx      ← Updated zoom controls
│   │   └── ElectricField.tsx
│   └── ui/
│       ├── HandDemoPage.tsx     ← Updated UI with part display
│       └── HandDemoPage.css
├── data/
│   └── handParts.ts             ← Hand parts data model (NEW)
└── state/
    └── selectionStore.ts        ← Extended with selectedPartId
```

---

## Technical Implementation

### Model Analysis Results
**OBJ File**: `16834_hand_v1_NEW.obj`
- **Vertices**: 66,848
- **Scale factor**: 0.01 (applied during load)
- **Bounding box (scaled)**:
  - X: -0.033 to 0.099 (width: 0.13)
  - Y: -0.041 to 0.038 (height: 0.08)
  - Z: 0.002 to 0.204 (depth: 0.20)
- **Structure**: Single mesh (no submeshes)

### Hit-Zone Configuration

Each finger and palm has an invisible spherical hit-zone:

```typescript
// Example: Index finger hit-zone
{
  id: 'index',
  position: new THREE.Vector3(0.02, 0.03, 0.19),
  radius: 0.012
}
```

**Positions are carefully calibrated based on**:
- Model vertex analysis (X/Y/Z bounds)
- Visual inspection of fingertip locations
- Anatomical proportions

**Debug Mode**: Set `DEBUG_HITZONES = true` in `HandModel.tsx` to visualize hit-zones as red semi-transparent spheres.

---

## Code Highlights

### 1. **HandModel.tsx** – Hit-Zone Creation
```typescript
// Create invisible spheres for click detection
hitZoneConfig.forEach(config => {
  const geometry = new THREE.SphereGeometry(config.radius, 16, 16);
  const material = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0, // Invisible
    depthTest: false
  });
  
  const hitZone = new THREE.Mesh(geometry, material);
  hitZone.position.copy(config.position);
  hitZone.userData.partId = config.id; // Store part ID
  hitZone.userData.isHitZone = true;
  
  hitZonesRef.current!.add(hitZone);
});
```

### 2. **HandModel.tsx** – Raycasting Logic
```typescript
const handleClick = (event: ThreeEvent<MouseEvent>) => {
  event.stopPropagation();
  
  // Check intersections in order (hit-zones have priority)
  for (const intersection of event.intersections) {
    if (intersection.object.userData.isHitZone) {
      const partId = intersection.object.userData.partId;
      selectPart(selectedPartId === partId ? null : partId);
      return;
    }
  }
  
  // No hit-zone clicked: deselect
  selectPart(null);
};
```

### 3. **PartLabel.tsx** – 3D Marker
```typescript
<group position={position}>
  {/* Glowing sphere */}
  <mesh>
    <sphereGeometry args={[0.008, 16, 16]} />
    <meshBasicMaterial color="#ffaa00" transparent opacity={0.8} />
  </mesh>
  
  {/* HTML label */}
  <Html center distanceFactor={0.15}>
    <div>{part.labelTh}</div>
    <div>{part.labelEn}</div>
  </Html>
</group>
```

### 4. **handParts.ts** – Data Model
```typescript
export const HAND_PARTS: HandPart[] = [
  { id: "thumb", labelTh: "นิ้วโป้ง", labelEn: "Thumb" },
  { id: "index", labelTh: "นิ้วชี้", labelEn: "Index finger" },
  // ... more parts
];
```

---

## Usage Instructions

### For Users
1. **Rotate**: Left-drag to rotate the hand
2. **Zoom**: Scroll to zoom in/out (now much closer!)
3. **Pan**: Right-drag to pan
4. **Select Part**: Click on a finger or palm
   - Selected part shows with glowing marker
   - Sidebar updates with Thai/English name
   - Click again to deselect

### For Developers
1. **Adjust hit-zone positions**:
   - Edit `hitZoneConfig` in `HandModel.tsx`
   - Enable `DEBUG_HITZONES = true` to visualize
   - Reload and test click detection

2. **Add more parts** (e.g., wrist, knuckles):
   - Add entry to `HAND_PARTS` in `handParts.ts`
   - Add hit-zone config in `HandModel.tsx`
   - No other changes needed!

3. **Extend to other models** (human body, organs):
   - Replace OBJ file
   - Update hit-zone positions
   - Rename data model (e.g., `bodyParts.ts`)
   - Architecture remains the same

---

## Testing Checklist

- [x] Zoom controls work smoothly
- [x] All 6 parts (5 fingers + palm) are clickable
- [x] Labels show correct Thai/English names
- [x] Glowing markers appear on selection
- [x] Selection state updates in sidebar
- [x] No TypeScript/ESLint errors
- [x] Hit-zones are invisible in production mode
- [x] Click detection prioritizes hit-zones over general model

---

## Modified Files Summary

### New Files
- ✅ `src/data/handParts.ts` – Hand parts data model
- ✅ `src/components/3d/PartLabel.tsx` – 3D label marker

### Updated Files
- ✅ `src/components/3d/SceneCanvas.tsx` – Extended zoom controls
- ✅ `src/components/3d/HandModel.tsx` – Hit-zones + raycasting
- ✅ `src/state/selectionStore.ts` – Added selectedPartId
- ✅ `src/components/ui/HandDemoPage.tsx` – Part display in UI

---

## Credits

**Model**: `16834_hand_v1_NEW.obj`  
**Technologies**: React Three Fiber, Three.js, Zustand, TypeScript  
**Upgrade Date**: November 21, 2025

Happy coding! 🚀
