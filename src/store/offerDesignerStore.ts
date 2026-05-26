import { create } from 'zustand';
import { Project, Floor, BuildingElement, Owner, Offer, ElementType, ZoningInfo, FacadeConfig, GroundPoint } from '../types/project';
import { projectService } from '../services/projectService';
import { createDefaultElement, createBuildingElement } from '../utils/elementFactory';

const getDefaultFloorHeight = (name: string, level: number, isBasement: boolean): number => {
  const norm = name.toLowerCase();
  if (norm.includes('zemin')) return 3.10;
  if (norm.includes('çatı') || norm.includes('penthouse') || norm.includes('dublex') || norm.includes('dubleks')) return 2.60;
  if (norm.includes('otopark')) return 3.00;
  if (isBasement) return 3.20;
  return 3.00; // Normal Kat
};

interface OfferDesignerState {
  project: Project | null;
  loading: boolean;
  error: string | null;
  designMode: 'template' | 'freeform';
  selectedElement: BuildingElement | null;
  selectedFloorId: string | null;
  
  // Actions
  loadProject: (id: string) => Promise<void>;
  updateProjectDetails: (details: Partial<Omit<Project, 'zoningInfo' | 'offers' | 'owners' | 'floors'>>) => void;
  updateZoningInfo: (info: Partial<ZoningInfo>) => void;
  updateFacadeConfig: (config: Partial<FacadeConfig>) => void;
  updateGroundLine: (points: GroundPoint[]) => void;
  setDesignMode: (mode: 'template' | 'freeform') => void;
  
  // Element Actions
  selectElement: (element: BuildingElement | null, floorId: string | null) => void;
  updateSelectedElement: (fields: Partial<BuildingElement>) => void;
  saveSelectedElement: () => void;
  deleteSelectedElement: () => void;
  deleteElement: (floorId: string, elementId: string) => void;
  addElementToFloor: (floorId: string, type: ElementType) => void;
  addElementToFloorAtIndex: (floorId: string, type: ElementType, index: number) => void;
  reorderElements: (floorId: string, elements: BuildingElement[]) => void;
  copyElement: (elementId: string, floorId: string) => void;
  moveElementToFloor: (elementId: string, fromFloorId: string, toFloorId: string) => void;
  moveElementToFloorAtIndex: (elementId: string, fromFloorId: string, toFloorId: string, index: number) => void;
  
  // Floor Actions
  addFloor: (isBasement: boolean) => void;
  removeFloor: (floorId: string) => void;
  moveFloor: (floorId: string, direction: 'up' | 'down') => void;
  updateFloorHeight: (floorId: string, height: number) => void;
  
  // Owner Actions
  addOwner: (owner: Omit<Owner, 'id'>) => void;
  updateOwner: (owner: Owner) => void;
  deleteOwner: (id: string) => void;
  
  // Offer Actions
  addOffer: (offer: Omit<Offer, 'id'>) => void;
  updateOffer: (offer: Offer) => void;
  deleteOffer: (id: string) => void;
  setActiveOffer: (offerId: string) => void;
  
  // Template Applicator
  applyTemplate: (templateType: string) => void;
  
  // Save Action
  saveProjectState: () => Promise<void>;
  resetProjectState: () => Promise<void>;
}

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

export const useOfferDesignerStore = create<OfferDesignerState>((set, get) => ({
  project: null,
  loading: false,
  error: null,
  designMode: 'freeform',
  selectedElement: null,
  selectedFloorId: null,

  loadProject: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const project = await projectService.getProject(id);
      const hasSavedState = localStorage.getItem(`kentiva_project_${id}`);
      
      // If first load (no saved localStorage state) and in freeform mode, start with empty floors
      const isFreeform = get().designMode === 'freeform';
      const initializedProject = {
        ...project,
        floors: hasSavedState ? project.floors : (isFreeform ? [] : project.floors)
      };

      set({ project: initializedProject, loading: false });
    } catch (err: any) {
      set({ error: err.message || 'Proje yüklenirken bir hata oluştu', loading: false });
    }
  },

  updateProjectDetails: (details) => {
    set((state) => {
      if (!state.project) return {};
      return {
        project: {
          ...state.project,
          ...details,
        },
      };
    });
  },

  updateZoningInfo: (info) => {
    set((state) => {
      if (!state.project) return {};
      return {
        project: {
          ...state.project,
          zoningInfo: {
            ...state.project.zoningInfo,
            ...info,
          },
        },
      };
    });
  },

  updateFacadeConfig: (config) => {
    set((state) => {
      if (!state.project) return {};
      return {
        project: {
          ...state.project,
          facadeConfig: {
            theme: state.project.facadeConfig?.theme || 'modern',
            colors: {
              main: '#e2e8f0',
              balcony: '#94a3b8',
              glass: '#0ea5e9',
              ground: '#cbd5e1',
              ...state.project.facadeConfig?.colors,
              ...config.colors,
            },
            ...config,
          },
        },
      };
    });
  },

  setDesignMode: (mode) => {
    set((state) => {
      if (!state.project) return { designMode: mode };

      // Serbest tasarımda tüm katları sil — sadece çatı + zemin kotu kalır
      // Şablon moduna dönünce mevcut katlar korunur (kullanıcı sıfırla ile geri alabilir)
      const updatedFloors = mode === 'freeform'
        ? []
        : state.project.floors;

      return {
        designMode: mode,
        project: {
          ...state.project,
          floors: updatedFloors,
        },
        selectedElement: null,
        selectedFloorId: null,
      };
    });
  },

  selectElement: (element, floorId) => {
    set({
      selectedElement: element ? { ...element } : null,
      selectedFloorId: floorId,
    });
  },

  updateSelectedElement: (fields) => {
    set((state) => {
      if (!state.selectedElement) return {};
      return {
        selectedElement: {
          ...state.selectedElement,
          ...fields,
        },
      };
    });
  },

  saveSelectedElement: () => {
    const { selectedElement, selectedFloorId, project } = get();
    if (!selectedElement || !selectedFloorId || !project) return;

    set((state) => {
      if (!state.project) return {};
      
      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== selectedFloorId) return floor;

        const updatedElements = floor.elements.map((el) => {
          if (el.id !== selectedElement.id) return el;
          return selectedElement;
        });

        return { ...floor, elements: updatedElements };
      });

      return {
        project: {
          ...state.project,
          floors: updatedFloors,
        },
        selectedElement: null,
        selectedFloorId: null,
      };
    });
  },

  deleteSelectedElement: () => {
    const { selectedElement, selectedFloorId, project } = get();
    if (!selectedElement || !selectedFloorId || !project) return;

    set((state) => {
      if (!state.project) return {};

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== selectedFloorId) return floor;

        const updatedElements = floor.elements.filter((el) => el.id !== selectedElement.id);
        
        // Re-calculate ordering
        const reordered = updatedElements.map((el, index) => ({
          ...el,
          order: index + 1,
        }));

        return { ...floor, elements: reordered };
      });

      return {
        project: {
          ...state.project,
          floors: updatedFloors,
        },
        selectedElement: null,
        selectedFloorId: null,
      };
    });
  },

  deleteElement: (floorId, elementId) => {
    const { project } = get();
    if (!project) return;

    set((state) => {
      if (!state.project) return {};

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;

        const updatedElements = floor.elements.filter((el) => el.id !== elementId);
        
        // Re-calculate ordering
        const reordered = updatedElements.map((el, index) => ({
          ...el,
          order: index + 1,
        }));

        return { ...floor, elements: reordered };
      });

      const isDeletedSelected = state.selectedElement?.id === elementId;

      return {
        project: {
          ...state.project,
          floors: updatedFloors,
        },
        selectedElement: isDeletedSelected ? null : state.selectedElement,
        selectedFloorId: isDeletedSelected ? null : state.selectedFloorId,
      };
    });
  },

  addElementToFloor: (floorId, type) => {
    const { project } = get();
    if (!project) return;

    const isCommon = ['stairs', 'parking', 'elevator', 'shelter', 'technical'].includes(type);
    const commonOwner = project.owners.find((o) => o.type === 'common') || project.owners[0];
    const defaultOwner = project.owners.find((o) => o.type === 'contractor') || project.owners[0];
    const ownerId = isCommon ? commonOwner.id : defaultOwner.id;

    set((state) => {
      if (!state.project) return {};

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        const existingCount = floor.elements.filter((el) => el.type === type).length;
        const newElement = createDefaultElement(type, ownerId, existingCount, floor.elements.length + 1);
        return { ...floor, elements: [...floor.elements, newElement] };
      });

      return { project: { ...state.project, floors: updatedFloors } };
    });
  },

  addElementToFloorAtIndex: (floorId, type, index) => {
    const { project } = get();
    if (!project) return;

    const isCommon = ['stairs', 'parking', 'elevator', 'shelter', 'technical'].includes(type);
    const commonOwner = project.owners.find((o) => o.type === 'common') || project.owners[0];
    const defaultOwner = project.owners.find((o) => o.type === 'contractor') || project.owners[0];
    const ownerId = isCommon ? commonOwner.id : defaultOwner.id;

    set((state) => {
      if (!state.project) return {};

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;

        const existingCount = floor.elements.filter((el) => el.type === type).length;
        const newElement = createDefaultElement(type, ownerId, existingCount, index + 1);

        const newElements = [...floor.elements];
        newElements.splice(index, 0, newElement);

        // Re-calculate ordering
        const reordered = newElements.map((el, idx) => ({
          ...el,
          order: idx + 1,
        }));

        return { ...floor, elements: reordered };
      });

      return { project: { ...state.project, floors: updatedFloors } };
    });
  },

  reorderElements: (floorId, elements) => {
    set((state) => {
      if (!state.project) return {};

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        
        // Update order field
        const reordered = elements.map((el, idx) => ({
          ...el,
          order: idx + 1,
        }));

        return {
          ...floor,
          elements: reordered,
        };
      });

      return {
        project: {
          ...state.project,
          floors: updatedFloors,
        },
      };
    });
  },

  copyElement: (elementId, floorId) => {
    const { project } = get();
    if (!project) return;

    set((state) => {
      if (!state.project) return {};

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        const original = floor.elements.find((el) => el.id === elementId);
        if (!original) return floor;
        const newElement = {
          ...original,
          id: `el_${Math.random().toString(36).substring(2, 9)}`,
          name: `${original.name} Kopya`,
          order: floor.elements.length + 1,
        };
        return { ...floor, elements: [...floor.elements, newElement] };
      });

      return { project: { ...state.project, floors: updatedFloors } };
    });
  },

  moveElementToFloor: (elementId, fromFloorId, toFloorId) => {
    const { project } = get();
    if (!project || fromFloorId === toFloorId) return;

    set((state) => {
      if (!state.project) return {};

      let movedElement: BuildingElement | null = null;

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id === fromFloorId) {
          movedElement = floor.elements.find((el) => el.id === elementId) || null;
          const filtered = floor.elements.filter((el) => el.id !== elementId);
          return { ...floor, elements: filtered.map((el, i) => ({ ...el, order: i + 1 })) };
        }
        if (floor.id === toFloorId && movedElement) {
          const newEl = { ...movedElement, order: floor.elements.length + 1 };
          return { ...floor, elements: [...floor.elements, newEl] };
        }
        return floor;
      });

      return {
        project: { ...state.project, floors: updatedFloors },
        selectedElement: null,
        selectedFloorId: null,
      };
    });
  },

  moveElementToFloorAtIndex: (elementId, fromFloorId, toFloorId, index) => {
    const { project } = get();
    if (!project) return;

    set((state) => {
      if (!state.project) return {};

      let movedElement: BuildingElement | null = null;

      // First remove element from source floor
      const tempFloors = state.project.floors.map((floor) => {
        if (floor.id === fromFloorId) {
          movedElement = floor.elements.find((el) => el.id === elementId) || null;
          const filtered = floor.elements.filter((el) => el.id !== elementId);
          return { ...floor, elements: filtered };
        }
        return floor;
      });

      if (!movedElement) return {};

      // Then insert element into target floor
      const updatedFloors = tempFloors.map((floor) => {
        if (floor.id === toFloorId) {
          const newElements = [...floor.elements];
          const insertIdx = index > newElements.length ? newElements.length : index;
          newElements.splice(insertIdx, 0, movedElement!);
          
          return {
            ...floor,
            elements: newElements.map((el, i) => ({ ...el, order: i + 1 }))
          };
        }
        // Also re-order the source floor
        if (floor.id === fromFloorId) {
          return {
            ...floor,
            elements: floor.elements.map((el, i) => ({ ...el, order: i + 1 }))
          };
        }
        return floor;
      });

      return {
        project: { ...state.project, floors: updatedFloors },
        selectedElement: state.selectedElement?.id === elementId ? null : state.selectedElement,
        selectedFloorId: state.selectedElement?.id === elementId ? null : state.selectedFloorId,
      };
    });
  },

  addFloor: (isBasement) => {
    const { project } = get();
    if (!project) return;

    set((state) => {
      if (!state.project) return {};

      const activeFloors = state.project.floors;
      let newLevel = 1;
      let name = '';

      if (activeFloors.length === 0) {
        if (isBasement) {
          newLevel = -1;
          name = '1. Bodrum Kat';
        } else {
          newLevel = 0;
          name = 'Zemin Kat';
        }
      } else {
        if (isBasement) {
          const basementFloors = activeFloors.filter((f) => f.isBasement);
          const minLevel = basementFloors.reduce((min, f) => (f.level < min ? f.level : min), 0);
          newLevel = minLevel - 1;
          name = `${Math.abs(newLevel)}. Bodrum Kat`;
        } else {
          const hasZemin = activeFloors.some((f) => f.level === 0);
          if (!hasZemin && !isBasement) {
            newLevel = 0;
            name = 'Zemin Kat';
          } else {
            const normalFloors = activeFloors.filter((f) => !f.isBasement && f.level > 0);
            const maxLevel = normalFloors.reduce((max, f) => (f.level > max ? f.level : max), 0);
            newLevel = maxLevel + 1;
            name = `${newLevel}. Normal Kat`;
          }
        }
      }

      const newFloor: Floor = {
        id: `floor_${generateId()}`,
        name,
        level: newLevel,
        isBasement,
        elements: [],
        heightMeter: isBasement ? 3.20 : (newLevel === 0 ? 3.10 : 3.00),
      };

      // Sort floors dynamically: highest level first
      const allFloors = [...activeFloors, newFloor].sort((a, b) => b.level - a.level);

      return {
        project: {
          ...state.project,
          floors: allFloors,
        },
      };
    });
  },

  removeFloor: (floorId) => {
    set((state) => {
      if (!state.project) return {};



      const updatedFloors = state.project.floors.filter((f) => f.id !== floorId);
      
      return {
        project: {
          ...state.project,
          floors: updatedFloors,
        },
        selectedElement: state.selectedFloorId === floorId ? null : state.selectedElement,
        selectedFloorId: state.selectedFloorId === floorId ? null : state.selectedFloorId,
      };
    });
  },

  moveFloor: (floorId, direction) => {
    set((state) => {
      if (!state.project) return {};

      const floors = [...state.project.floors];
      const index = floors.findIndex((f) => f.id === floorId);
      if (index === -1) return {};

      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= floors.length) return {};

      const currentFloor = floors[index];
      const targetFloor = floors[targetIndex];

      // Swap level, isBasement, name, and heightMeter
      const tempLevel = currentFloor.level;
      const tempIsBasement = currentFloor.isBasement;
      const tempName = currentFloor.name;
      const tempHeightMeter = currentFloor.heightMeter;

      floors[index] = {
        ...currentFloor,
        level: targetFloor.level,
        isBasement: targetFloor.isBasement,
        name: targetFloor.name,
        heightMeter: targetFloor.heightMeter,
      };

      floors[targetIndex] = {
        ...targetFloor,
        level: tempLevel,
        isBasement: tempIsBasement,
        name: tempName,
        heightMeter: tempHeightMeter,
      };

      const sortedFloors = floors.sort((a, b) => b.level - a.level);

      return {
        project: {
          ...state.project,
          floors: sortedFloors,
        },
      };
    });
  },

  updateFloorHeight: (floorId, height) => {
    set((state) => {
      if (!state.project) return {};
      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        return { ...floor, heightMeter: height };
      });
      return {
        project: {
          ...state.project,
          floors: updatedFloors,
        },
      };
    });
  },

  updateGroundLine: (points) => {
    set((state) => {
      if (!state.project) return {};
      return {
        project: {
          ...state.project,
          groundLine: { points },
        },
      };
    });
  },

  addOwner: (owner) => {
    set((state) => {
      if (!state.project) return {};
      
      const newOwner: Owner = {
        ...owner,
        id: `owner_${generateId()}`,
      };

      return {
        project: {
          ...state.project,
          owners: [...state.project.owners, newOwner],
        },
      };
    });
  },

  updateOwner: (updatedOwner) => {
    set((state) => {
      if (!state.project) return {};

      const updated = state.project.owners.map((o) => (o.id === updatedOwner.id ? updatedOwner : o));

      return {
        project: {
          ...state.project,
          owners: updated,
        },
      };
    });
  },

  deleteOwner: (id) => {
    const { project } = get();
    if (!project) return;
    
    // Do not allow deleting last contractor or landowner
    const ownerToDelete = project.owners.find((o) => o.id === id);
    if (!ownerToDelete) return;
    
    const sameTypeCount = project.owners.filter((o) => o.type === ownerToDelete.type).length;
    if (sameTypeCount <= 1 && ownerToDelete.type !== 'common') {
      return; // Keep at least one
    }

    set((state) => {
      if (!state.project) return {};

      const newOwners = state.project.owners.filter((o) => o.id !== id);
      
      // Fallback owner for orphaned elements
      const fallbackOwner = newOwners.find((o) => o.type === ownerToDelete.type) || newOwners[0];

      const updatedFloors = state.project.floors.map((floor) => {
        const elements = floor.elements.map((el) => {
          if (el.ownerId === id) {
            return { ...el, ownerId: fallbackOwner.id };
          }
          return el;
        });
        return { ...floor, elements };
      });

      return {
        project: {
          ...state.project,
          owners: newOwners,
          floors: updatedFloors,
        },
      };
    });
  },

  addOffer: (offer) => {
    set((state) => {
      if (!state.project) return {};
      
      const newOffer: Offer = {
        ...offer,
        id: `offer_${generateId()}`,
      };

      return {
        project: {
          ...state.project,
          offers: [...state.project.offers, newOffer],
          activeOfferId: newOffer.id, // Make it active
        },
      };
    });
  },

  updateOffer: (updatedOffer) => {
    set((state) => {
      if (!state.project) return {};

      const updated = state.project.offers.map((o) => (o.id === updatedOffer.id ? updatedOffer : o));

      return {
        project: {
          ...state.project,
          offers: updated,
        },
      };
    });
  },

  deleteOffer: (id) => {
    const { project } = get();
    if (!project) return;
    if (project.offers.length <= 1) return; // Keep at least one

    set((state) => {
      if (!state.project) return {};

      const newOffers = state.project.offers.filter((o) => o.id !== id);
      const newActiveId = state.project.activeOfferId === id ? newOffers[0].id : state.project.activeOfferId;

      return {
        project: {
          ...state.project,
          offers: newOffers,
          activeOfferId: newActiveId,
        },
      };
    });
  },

  setActiveOffer: (offerId) => {
    set((state) => {
      if (!state.project) return {};
      return {
        project: {
          ...state.project,
          activeOfferId: offerId,
        },
      };
    });
  },

  applyTemplate: (templateType) => {
    const { project } = get();
    if (!project) return;

    const contractorId = project.owners.find((o) => o.type === 'contractor')?.id || 'owner-contractor';
    const landownerId = project.owners.find((o) => o.type === 'landowner')?.id || 'owner-landowner-1';
    const commonId = project.owners.find((o) => o.type === 'common')?.id || 'owner-common';

    let floors: Floor[] = [];

    const makeStairs = (order: number): BuildingElement => ({
      id: `el_${generateId()}`,
      name: 'Merdiven',
      type: 'stairs',
      grossM2: 20,
      netM2: 15,
      facade: 'Ortak',
      ownerId: commonId,
      hasBalcony: false,
      note: '',
      order,
    });

    const makeApartment = (num: number, ownerId: string, gross: number, order: number, facade = 'Güney'): BuildingElement => ({
      id: `el_${generateId()}`,
      name: `Daire ${num}`,
      type: 'apartment',
      grossM2: gross,
      netM2: Math.round(gross * 0.8),
      facade,
      ownerId,
      hasBalcony: true,
      note: '',
      order,
      roomLayout: '2+1',
    });

    switch (templateType) {
      case 'one-per-floor': // Her katta tek daire
        floors = [
          {
            id: 'f3', level: 3, name: '3. Normal Kat', isBasement: false,
            elements: [makeApartment(4, contractorId, 160, 1, 'Güney-Doğu-Batı'), makeStairs(2)]
          },
          {
            id: 'f2', level: 2, name: '2. Normal Kat', isBasement: false,
            elements: [makeApartment(3, landownerId, 160, 1, 'Güney-Doğu-Batı'), makeStairs(2)]
          },
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [makeApartment(2, landownerId, 160, 1, 'Güney-Doğu-Batı'), makeStairs(2)]
          },
          {
            id: 'fz', level: 0, name: 'Zemin Kat', isBasement: false,
            elements: [makeApartment(1, landownerId, 140, 1, 'Ön Cephe'), makeStairs(2)]
          }
        ];
        break;

      case 'two-per-floor': // Her katta çift daire
        floors = [
          {
            id: 'f3', level: 3, name: '3. Normal Kat', isBasement: false,
            elements: [makeApartment(7, contractorId, 85, 1, 'Güney'), makeApartment(8, contractorId, 85, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'f2', level: 2, name: '2. Normal Kat', isBasement: false,
            elements: [makeApartment(5, contractorId, 85, 1, 'Güney'), makeApartment(6, landownerId, 85, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [makeApartment(3, landownerId, 85, 1, 'Güney'), makeApartment(4, landownerId, 85, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'fz', level: 0, name: 'Zemin Kat', isBasement: false,
            elements: [makeApartment(1, landownerId, 80, 1, 'Güney'), makeApartment(2, landownerId, 80, 2, 'Kuzey'), makeStairs(3)]
          }
        ];
        break;

      case 'three-per-floor': // Her katta üç daire
        floors = [
          {
            id: 'f2', level: 2, name: '2. Normal Kat', isBasement: false,
            elements: [
              makeApartment(7, contractorId, 60, 1, 'Güney'),
              makeApartment(8, contractorId, 60, 2, 'Kuzey'),
              makeApartment(9, landownerId, 60, 3, 'Doğu'),
              makeStairs(4)
            ]
          },
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [
              makeApartment(4, landownerId, 60, 1, 'Güney'),
              makeApartment(5, landownerId, 60, 2, 'Kuzey'),
              makeApartment(6, landownerId, 60, 3, 'Doğu'),
              makeStairs(4)
            ]
          },
          {
            id: 'fz', level: 0, name: 'Zemin Kat', isBasement: false,
            elements: [
              makeApartment(1, landownerId, 55, 1, 'Güney'),
              makeApartment(2, landownerId, 55, 2, 'Kuzey'),
              makeApartment(3, landownerId, 55, 3, 'Doğu'),
              makeStairs(4)
            ]
          }
        ];
        break;

      case 'four-per-floor': // Her katta dört daire
        floors = [
          {
            id: 'f2', level: 2, name: '2. Normal Kat', isBasement: false,
            elements: [
              makeApartment(5, contractorId, 45, 1, 'Güney-Doğu'),
              makeApartment(6, contractorId, 45, 2, 'Güney-Batı'),
              makeApartment(7, landownerId, 45, 3, 'Kuzey-Doğu'),
              makeApartment(8, landownerId, 45, 4, 'Kuzey-Batı'),
              makeStairs(5)
            ]
          },
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [
              makeApartment(1, landownerId, 45, 1, 'Güney-Doğu'),
              makeApartment(2, landownerId, 45, 2, 'Güney-Batı'),
              makeApartment(3, landownerId, 45, 3, 'Kuzey-Doğu'),
              makeApartment(4, landownerId, 45, 4, 'Kuzey-Batı'),
              makeStairs(5)
            ]
          }
        ];
        break;

      case 'parking-zemin-daire': // Otopark + zemin + daire
        floors = [
          {
            id: 'f2', level: 2, name: '2. Normal Kat', isBasement: false,
            elements: [makeApartment(3, contractorId, 95, 1, 'Güney'), makeApartment(4, landownerId, 95, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [makeApartment(1, landownerId, 95, 1, 'Güney'), makeApartment(2, landownerId, 95, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'fz', level: 0, name: 'Zemin Kat', isBasement: false,
            elements: [
              {
                id: `el_${generateId()}`, name: 'Dükkan A', type: 'shop', grossM2: 170, netM2: 140,
                facade: 'Ön Cephe', ownerId: landownerId, hasBalcony: false, note: '', order: 1
              },
              makeStairs(2)
            ]
          },
          {
            id: 'fb1', level: -1, name: '1. Bodrum Kat', isBasement: true,
            elements: [
              {
                id: `el_${generateId()}`, name: 'Kapalı Otopark', type: 'parking', grossM2: 240, netM2: 200,
                facade: 'Bodrum', ownerId: commonId, hasBalcony: false, note: '', order: 1
              },
              {
                id: `el_${generateId()}`, name: 'Sığınak', type: 'shelter', grossM2: 40, netM2: 30,
                facade: 'Bodrum', ownerId: commonId, hasBalcony: false, note: '', order: 2
              }
            ]
          }
        ];
        break;

      case 'shop-above-daire': // Dükkan üstü daire
        floors = [
          {
            id: 'f2', level: 2, name: '2. Normal Kat', isBasement: false,
            elements: [makeApartment(3, contractorId, 95, 1, 'Güney'), makeApartment(4, landownerId, 95, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [makeApartment(1, landownerId, 95, 1, 'Güney'), makeApartment(2, landownerId, 95, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'fz', level: 0, name: 'Zemin Kat', isBasement: false,
            elements: [
              {
                id: `el_${generateId()}`, name: 'Dükkan A (Cadde)', type: 'shop', grossM2: 120, netM2: 100,
                facade: 'Güney', ownerId: contractorId, hasBalcony: false, note: '', order: 1
              },
              {
                id: `el_${generateId()}`, name: 'Dükkan B', type: 'shop', grossM2: 100, netM2: 80,
                facade: 'Kuzey', ownerId: landownerId, hasBalcony: false, note: '', order: 2
              },
              makeStairs(3)
            ]
          }
        ];
        break;

      case 'bodrum-zemin-daire': // Bodrum + zemin + daire
        floors = [
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [makeApartment(1, landownerId, 100, 1, 'Güney'), makeApartment(2, landownerId, 100, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'fz', level: 0, name: 'Zemin Kat', isBasement: false,
            elements: [
              {
                id: `el_${generateId()}`, name: 'Ofis A', type: 'office', grossM2: 100, netM2: 80,
                facade: 'Güney', ownerId: contractorId, hasBalcony: false, note: '', order: 1
              },
              {
                id: `el_${generateId()}`, name: 'Ofis B', type: 'office', grossM2: 100, netM2: 80,
                facade: 'Kuzey', ownerId: landownerId, hasBalcony: false, note: '', order: 2
              },
              makeStairs(3)
            ]
          },
          {
            id: 'fb1', level: -1, name: '1. Bodrum Kat', isBasement: true,
            elements: [
              {
                id: `el_${generateId()}`, name: 'Ortak Depo', type: 'warehouse', grossM2: 120, netM2: 100,
                facade: 'Ortak', ownerId: commonId, hasBalcony: false, note: '', order: 1
              },
              {
                id: `el_${generateId()}`, name: 'Sığınak & Teknik Odalar', type: 'shelter', grossM2: 100, netM2: 80,
                facade: 'Ortak', ownerId: commonId, hasBalcony: false, note: '', order: 2
              }
            ]
          }
        ];
        break;

      case 'duplex-roof': // Dubleks çatı katlı daire
        floors = [
          {
            id: 'f3', level: 3, name: '3. Normal Kat (Çatı Katı)', isBasement: false,
            elements: [
              {
                id: `el_${generateId()}`, name: 'Daire 5 (Dubleks)', type: 'duplex', grossM2: 130, netM2: 105,
                facade: 'Güney (Teraslı)', ownerId: contractorId, hasBalcony: true, note: '', order: 1
              },
              {
                id: `el_${generateId()}`, name: 'Daire 6 (Kompakt)', type: 'apartment', grossM2: 70, netM2: 55,
                facade: 'Kuzey', ownerId: landownerId, hasBalcony: false, note: '', order: 2
              },
              makeStairs(3)
            ]
          },
          {
            id: 'f2', level: 2, name: '2. Normal Kat', isBasement: false,
            elements: [makeApartment(3, landownerId, 100, 1, 'Güney'), makeApartment(4, landownerId, 100, 2, 'Kuzey'), makeStairs(3)]
          },
          {
            id: 'f1', level: 1, name: '1. Normal Kat', isBasement: false,
            elements: [makeApartment(1, landownerId, 100, 1, 'Güney'), makeApartment(2, landownerId, 100, 2, 'Kuzey'), makeStairs(3)]
          }
        ];
        break;

      default:
        return;
    }

    const floorsWithHeights = floors.map(f => ({
      ...f,
      heightMeter: f.heightMeter ?? getDefaultFloorHeight(f.name, f.level, f.isBasement)
    }));

    set((state) => {
      if (!state.project) return {};
      return {
        project: {
          ...state.project,
          floors: floorsWithHeights,
        },
        selectedElement: null,
        selectedFloorId: null,
      };
    });
  },

  saveProjectState: async () => {
    const { project } = get();
    if (!project) return;
    set({ loading: true, error: null });
    try {
      const saved = await projectService.saveProject(project);
      set({ project: saved, loading: false });
    } catch (err: any) {
      set({ error: err.message || 'Proje kaydedilirken hata oluştu', loading: false });
    }
  },

  resetProjectState: async () => {
    const { project } = get();
    if (!project) return;
    set({ loading: true, error: null });
    try {
      const reset = await projectService.resetProject(project.id);
      const isFreeform = get().designMode === 'freeform';
      const initializedReset = {
        ...reset,
        floors: isFreeform ? [] : reset.floors
      };
      set({ project: initializedReset, loading: false, selectedElement: null, selectedFloorId: null });
    } catch (err: any) {
      set({ error: err.message || 'Proje sıfırlanırken hata oluştu', loading: false });
    }
  }
}));
