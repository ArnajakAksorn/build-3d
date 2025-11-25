import { create } from 'zustand';

/**
 * State store for managing:
 * - Selected 3D element (hand) and its specific part (finger, palm)
 * - Electric field animation toggle
 */

interface SelectionState {
  // Currently selected element ID (null = nothing selected)
  selectedElement: string | null;
  
  // Currently selected hand part ID (e.g., "thumb", "index", "palm", null)
  selectedPartId: string | null;
  
  // Whether the electric field animation is active
  electricFieldEnabled: boolean;
  
  // Actions
  selectElement: (elementId: string | null) => void;
  selectPart: (partId: string | null) => void;
  toggleElectricField: () => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedElement: null,
  selectedPartId: null,
  electricFieldEnabled: false,
  
  selectElement: (elementId) => set({ selectedElement: elementId }),
  
  selectPart: (partId) => set({ 
    selectedPartId: partId,
    selectedElement: partId ? 'Hand' : null // Auto-select hand when part is selected
  }),
  
  toggleElectricField: () => 
    set((state) => ({ electricFieldEnabled: !state.electricFieldEnabled })),
}));
