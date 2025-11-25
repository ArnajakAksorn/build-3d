import { SceneCanvas } from '../3d/SceneCanvas';
import { HandModel } from '../3d/HandModel';
import { ElectricField } from '../3d/ElectricField';
import { useSelectionStore } from '../../state/selectionStore';
import { getHandPart } from '../../data/handParts';
import './HandDemoPage.css';

/**
 * HandDemoPage is the main page component that brings everything together:
 * - UI controls (title, selection status, toggle button)
 * - 3D canvas with hand model and optional electric field effect
 */
export function HandDemoPage() {
  const { selectedElement, selectedPartId, electricFieldEnabled, toggleElectricField } = useSelectionStore();
  
  // Get the part information if a specific part is selected
  const selectedPart = selectedPartId ? getHandPart(selectedPartId) : null;
  
  return (
    <div className="hand-demo-page">
      {/* Control Panel */}
      <div className="control-panel">
        <h1>3D Hand Demo</h1>
        
        <div className="status-section">
          <h3>Status</h3>
          <p className="selection-status">
            <strong>Selected:</strong>{' '}
            {selectedPart ? (
              <span>
                {selectedPart.labelTh} ({selectedPart.labelEn})
              </span>
            ) : selectedElement ? (
              selectedElement
            ) : (
              'None'
            )}
          </p>
          <p className="hint">
            💡 Click on fingers or palm to select specific parts
          </p>
        </div>
        
        <div className="controls-section">
          <h3>Controls</h3>
          <button 
            className={`toggle-button ${electricFieldEnabled ? 'active' : ''}`}
            onClick={toggleElectricField}
          >
            {electricFieldEnabled ? '⚡ Electric Field: ON' : '⚡ Electric Field: OFF'}
          </button>
        </div>
        
        <div className="info-section">
          <h3>Instructions</h3>
          <ul>
            <li>🖱️ <strong>Left-drag:</strong> Rotate view</li>
            <li>🖱️ <strong>Right-drag:</strong> Pan</li>
            <li>🖱️ <strong>Scroll:</strong> Zoom in/out</li>
            <li>🖱️ <strong>Click hand:</strong> Select/deselect</li>
          </ul>
        </div>
      </div>
      
      {/* 3D Scene */}
      <div className="scene-container">
        <SceneCanvas>
          <HandModel />
          {electricFieldEnabled && <ElectricField />}
        </SceneCanvas>
      </div>
    </div>
  );
}
