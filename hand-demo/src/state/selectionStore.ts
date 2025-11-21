import { create } from 'zustand';

/**
 * State store for managing:
 * - Selected 3D element (currently just "Hand", but extensible to organs later)
 * - Electric field animation toggle
 */

interface SelectionState {
  // Currently selected element ID (null = nothing selected)
  selectedElement: string | null;
  
  // Whether the electric field animation is active
  electricFieldEnabled: boolean;
  
  // Actions
  selectElement: (elementId: string | null) => void;
  toggleElectricField: () => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedElement: null,
  electricFieldEnabled: false,
  
  selectElement: (elementId) => set({ selectedElement: elementId }),
  
  toggleElectricField: () => 
    set((state) => ({ electricFieldEnabled: !state.electricFieldEnabled })),
}));
