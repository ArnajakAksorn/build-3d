# 3D Hand Demo

A React + TypeScript 3D demo application built with React Three Fiber. This project demonstrates interactive 3D model loading, selection, and particle effects using a 3D hand model.

## Features

- **3D Model Loading**: OBJ/MTL format support with textures
- **Interactive Selection**: Click to select/deselect the 3D model with visual feedback
- **Electric Field Effect**: Toggle-able particle animation around the model
- **Orbit Controls**: Rotate, pan, and zoom the 3D view
- **Responsive Layout**: Works on desktop and mobile devices
- **Extensible Architecture**: Designed to easily support multiple body parts/organs

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **React Three Fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for R3F
- **Three.js** - 3D graphics library
- **Zustand** - Lightweight state management

## Project Structure

```
src/
├── components/
│   ├── 3d/
│   │   ├── SceneCanvas.tsx      # R3F Canvas setup with lights & controls
│   │   ├── HandModel.tsx        # OBJ/MTL loader and selection logic
│   │   └── ElectricField.tsx    # Particle animation effect
│   └── ui/
│       ├── HandDemoPage.tsx     # Main page layout
│       └── HandDemoPage.css     # Styling
├── state/
│   └── selectionStore.ts        # Zustand state management
├── App.tsx                      # App wrapper
└── main.tsx                     # Entry point

public/
└── models/
    └── hand/
        ├── 16834_hand_v1_NEW.obj
        ├── Blank.mtl
        └── Blank image.jpg
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Clone or navigate to this directory:
   ```bash
   cd hand-demo
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Make sure your 3D model files are in `public/models/hand/`:
   - `16834_hand_v1_NEW.obj`
   - `Blank.mtl`
   - `Blank image.jpg` (optional texture)

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser to the URL shown (typically `http://localhost:5173`)

## Usage

### Controls

- **Left Mouse Drag**: Rotate the view
- **Right Mouse Drag**: Pan the camera
- **Mouse Wheel**: Zoom in/out
- **Click on Hand**: Select/deselect (shows blue highlight when selected)
- **Toggle Electric Field Button**: Turn particle animation on/off

### Extending for Body/Organs

This architecture is designed to be extended for a full body model with multiple selectable parts:

1. **Replace the model**: Swap `HandModel.tsx` with your body model component
2. **Add multiple parts**: 
   - Update `selectionStore.ts` to handle multiple IDs
   - Create components for each organ/body part
   - Use raycasting to detect which part was clicked
3. **Customize effects**: Adjust `ElectricField.tsx` or create new effects per organ

### Key Code Patterns

**Loading OBJ with MTL:**
```typescript
// See HandModel.tsx lines 24-59
const mtlLoader = new MTLLoader();
const objLoader = new OBJLoader();

mtlLoader.load('path/to/file.mtl', (materials) => {
  materials.preload();
  objLoader.setMaterials(materials);
  objLoader.load('path/to/file.obj', (object) => {
    // Use the loaded model
  });
});
```

**Selection with Raycasting:**
```typescript
// See HandModel.tsx lines 102-106
const handleClick = (event: ThreeEvent<MouseEvent>) => {
  event.stopPropagation();
  selectElement(isSelected ? null : 'Hand');
};
```

**State Management:**
```typescript
// See selectionStore.ts
const { selectedElement, electricFieldEnabled, toggleElectricField } = useSelectionStore();
```

## Building for Production

```bash
npm run build
```

The production build will be in the `dist/` folder.

## Troubleshooting

### Model doesn't appear
- Check browser console for loading errors
- Verify file paths in `public/models/hand/`
- Adjust the scale value in `HandModel.tsx` (line 47) if model is too large/small

### Model appears black
- Check lighting in `SceneCanvas.tsx`
- Verify MTL file has proper material definitions
- Ensure texture image exists and is referenced correctly in MTL

### Performance issues
- Reduce particle count in `ElectricField.tsx` (line 23)
- Simplify the 3D model (reduce polygon count)
- Adjust animation complexity

## Future Enhancements

- [ ] Add more organ models (heart, lungs, brain, etc.)
- [ ] Implement organ hierarchy/grouping
- [ ] Add info panels for selected organs
- [ ] Animation presets (breathing, heartbeat, etc.)
- [ ] VR/AR support
- [ ] Model annotation system
- [ ] Export/screenshot functionality

## License

MIT

## Credits

Built as a learning demo for 3D web applications with React Three Fiber.
