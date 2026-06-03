import { create } from 'zustand';
import { Project, Floor, BuildingElement, Owner, Offer, ElementType, ZoningInfo, FacadeConfig, GroundPoint, LandownerShare } from '../types/project';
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

const normalizeFloorNamesAndHeights = (floors: Floor[]): Floor[] => {
  const sorted = [...floors].sort((a, b) => b.level - a.level);
  
  return sorted.map((floor, idx) => {
    const isTop = idx === 0;
    const isRoofFloor = isTop && (
      floor.elements.some(el => el.type === 'penthouse') || 
      floor.name.toLowerCase().includes('çatı') || 
      (floor.isDuplex && floor.duplexType === 'upper')
    );

    let name = floor.name;
    let heightMeter = floor.heightMeter;

    if (floor.isBasement) {
      name = `${Math.abs(floor.level)}. Bodrum Kat`;
      if (!heightMeter || heightMeter === 2.60) heightMeter = 3.20;
    } else if (floor.level === 0) {
      name = 'Zemin Kat';
      if (!heightMeter || heightMeter === 2.60) heightMeter = 3.10;
    } else {
      if (isRoofFloor) {
        name = 'Çatı Katı';
        if (!heightMeter || heightMeter === 3.00) heightMeter = 2.60;
      } else {
        name = `${floor.level}. Normal Kat`;
        if (!heightMeter || heightMeter === 2.60) heightMeter = 3.00;
      }
    }

    return {
      ...floor,
      name,
      heightMeter,
    };
  });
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
  addElementToFloor: (floorId: string, type: ElementType, blockId?: string) => void;
  addElementToFloorAtIndex: (floorId: string, type: ElementType, index: number, blockId?: string) => void;
  reorderElements: (floorId: string, elements: BuildingElement[]) => void;
  copyElement: (elementId: string, floorId: string) => void;
  moveElementToFloor: (elementId: string, fromFloorId: string, toFloorId: string) => void;
  moveElementToFloorAtIndex: (elementId: string, fromFloorId: string, toFloorId: string, index: number, targetBlockId?: string) => void;
  
  // Floor Actions
  addFloor: (isBasement: boolean) => void;
  addDuplexFloor: (type: 'normal' | 'reverse') => void;
  removeFloor: (floorId: string) => void;
  moveFloor: (floorId: string, direction: 'up' | 'down') => void;
  updateFloorHeight: (floorId: string, height: number) => void;
  
  // Block Actions
  addBlock: (name: string) => void;
  removeBlock: (blockId: string) => void;
  updateBlockName: (blockId: string, name: string) => void;
  toggleSharedBasement: (floorId: string) => void;
  
  // Owner Actions
  addOwner: (owner: Omit<Owner, 'id'>) => void;
  updateOwner: (owner: Owner) => void;
  deleteOwner: (id: string) => void;
  
  // Landowner Share Actions
  addLandownerShare: (share: Omit<LandownerShare, 'id'>) => void;
  updateLandownerShare: (share: LandownerShare) => void;
  deleteLandownerShare: (id: string) => void;
  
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

const syncLandownersToOwners = (project: Project): Owner[] => {
  const currentOwners = [...project.owners];
  const systemOwners = currentOwners.filter((o) => o.type === 'contractor' || o.type === 'common');
  const existingLandowners = currentOwners.filter((o) => o.type === 'landowner');

  const syncedLandowners: Owner[] = [];
  const shares = project.landownerShares || [];
  
  const colors = ['#f43f5e', '#ec4899', '#d946ef', '#8b5cf6', '#6366f1', '#3b82f6', '#0ea5e9', '#06b6d4', '#14b8a6', '#10b981', '#22c55e', '#84cc16', '#eab308', '#f59e0b', '#f97316'];

  shares.forEach((share) => {
    if (share.isActive) {
      const exactExisting = existingLandowners.find((o) => o.id === share.id);
      if (exactExisting) {
        syncedLandowners.push({ ...exactExisting, name: share.name });
      } else {
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        syncedLandowners.push({
          id: share.id,
          name: share.name,
          type: 'landowner',
          color: randomColor,
        });
      }
    }
  });

  return [...systemOwners, ...syncedLandowners];
};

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
      // Migrate existing landowners to landownerShares if missing
      let initialLandownerShares = project.landownerShares;
      if (!initialLandownerShares) {
        initialLandownerShares = project.owners
          .filter(o => o.type === 'landowner')
          .map(o => ({
            id: o.id,
            name: o.name,
            oldSharePercent: 0,
            oldGrossM2: 0,
            isActive: true,
          }));
      }

      const isFreeform = get().designMode === 'freeform';
      const initializedProject = {
        ...project,
        landownerShares: initialLandownerShares,
        floors: normalizeFloorNamesAndHeights(hasSavedState ? project.floors : (isFreeform ? [] : project.floors))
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
      
      const partnerId = selectedElement.linkedElementId;

      const updatedFloors = state.project.floors.map((floor) => {
        const updatedElements = floor.elements.map((el) => {
          if (el.id === selectedElement.id) {
            return selectedElement;
          }
          if (partnerId && el.id === partnerId) {
            return {
              ...el,
              ownerId: selectedElement.ownerId,
              includeInShareCalculation: selectedElement.includeInShareCalculation,
            };
          }
          return el;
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

      const partnerId = selectedElement.linkedElementId;

      const updatedFloors = state.project.floors.map((floor) => {
        let filtered = floor.elements.filter((el) => el.id !== selectedElement.id);
        if (partnerId) {
          filtered = filtered.filter((el) => el.id !== partnerId);
        }
        
        return { 
          ...floor, 
          elements: filtered.map((el, index) => ({ ...el, order: index + 1 })) 
        };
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

      const floor = state.project.floors.find(f => f.id === floorId);
      const element = floor?.elements.find(e => e.id === elementId);
      const partnerId = element?.linkedElementId;

      const updatedFloors = state.project.floors.map((f) => {
        let filtered = f.elements.filter((el) => el.id !== elementId);
        if (partnerId) {
          filtered = filtered.filter((el) => el.id !== partnerId);
        }
        return {
          ...f,
          elements: filtered.map((el, idx) => ({ ...el, order: idx + 1 }))
        };
      });

      const isDeletedSelected = state.selectedElement?.id === elementId || (partnerId && state.selectedElement?.id === partnerId);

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

  addElementToFloor: (floorId, type, blockId) => {
    const { project } = get();
    if (!project) return;

    const isCommon = ['stairs', 'parking', 'elevator', 'shelter', 'technical'].includes(type);
    const commonOwner = project.owners.find((o) => o.type === 'common') || project.owners[0];
    const defaultOwner = project.owners.find((o) => o.type === 'contractor') || project.owners[0];
    const ownerId = isCommon ? commonOwner.id : defaultOwner.id;

    set((state) => {
      if (!state.project) return {};

      const sourceFloor = state.project.floors.find(f => f.id === floorId);
      const isBasement = sourceFloor?.isBasement ?? false;
      const finalBlockId = isBasement ? 'shared' : blockId;
      const isDuplexPair = sourceFloor?.isDuplex && sourceFloor.duplexPartnerFloorId && type === 'duplex';

      if (isDuplexPair) {
        const partnerFloorId = sourceFloor.duplexPartnerFloorId!;
        const partnerFloor = state.project.floors.find(f => f.id === partnerFloorId);
        
        if (partnerFloor) {
          const elId1 = `el_${generateId()}`;
          const elId2 = `el_${generateId()}`;

          const existingCount1 = sourceFloor.elements.filter((el) => el.type === type).length;
          const newEl1 = createBuildingElement(type, floorId, {
            id: elId1,
            name: `Dubleks ${existingCount1 + 1}`,
            ownerId,
            linkedElementId: elId2,
            order: sourceFloor.elements.length + 1,
            blockId: finalBlockId,
          });

          const newEl2 = createBuildingElement(type, partnerFloorId, {
            id: elId2,
            name: `Dubleks ${existingCount1 + 1} (Eş)`,
            ownerId,
            linkedElementId: elId1,
            order: partnerFloor.elements.length + 1,
            blockId: finalBlockId,
          });

          const updatedFloors = state.project.floors.map((floor) => {
            if (floor.id === floorId) {
              return { ...floor, elements: [...floor.elements, newEl1] };
            }
            if (floor.id === partnerFloorId) {
              return { ...floor, elements: [...floor.elements, newEl2] };
            }
            return floor;
          });

          return { project: { ...state.project, floors: updatedFloors } };
        }
      }

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        const existingCount = floor.elements.filter((el) => el.type === type).length;
        const newElement = createDefaultElement(type, ownerId, existingCount, floor.elements.length + 1);
        newElement.blockId = finalBlockId;
        return { ...floor, elements: [...floor.elements, newElement] };
      });

      return { project: { ...state.project, floors: updatedFloors } };
    });
  },

  addElementToFloorAtIndex: (floorId, type, index, blockId) => {
    const { project } = get();
    if (!project) return;

    const isCommon = ['stairs', 'parking', 'elevator', 'shelter', 'technical'].includes(type);
    const commonOwner = project.owners.find((o) => o.type === 'common') || project.owners[0];
    const defaultOwner = project.owners.find((o) => o.type === 'contractor') || project.owners[0];
    const ownerId = isCommon ? commonOwner.id : defaultOwner.id;

    set((state) => {
      if (!state.project) return {};

      const sourceFloor = state.project.floors.find(f => f.id === floorId);
      const isBasement = sourceFloor?.isBasement ?? false;
      const finalBlockId = isBasement ? 'shared' : blockId;
      const isDuplexPair = sourceFloor?.isDuplex && sourceFloor.duplexPartnerFloorId && type === 'duplex';

      if (isDuplexPair) {
        const partnerFloorId = sourceFloor.duplexPartnerFloorId!;
        const partnerFloor = state.project.floors.find(f => f.id === partnerFloorId);
        
        if (partnerFloor) {
          const elId1 = `el_${generateId()}`;
          const elId2 = `el_${generateId()}`;

          const existingCount1 = sourceFloor.elements.filter((el) => el.type === type).length;
          const newEl1 = createBuildingElement(type, floorId, {
            id: elId1,
            name: `Dubleks ${existingCount1 + 1}`,
            ownerId,
            linkedElementId: elId2,
            order: index + 1,
            blockId: finalBlockId,
          });

          const newEl2 = createBuildingElement(type, partnerFloorId, {
            id: elId2,
            name: `Dubleks ${existingCount1 + 1} (Eş)`,
            ownerId,
            linkedElementId: elId1,
            order: index + 1,
            blockId: finalBlockId,
          });

          const updatedFloors = state.project.floors.map((floor) => {
            if (floor.id === floorId) {
              const newElements = [...floor.elements];
              newElements.splice(index, 0, newEl1);
              return {
                ...floor,
                elements: newElements.map((el, idx) => ({ ...el, order: idx + 1 }))
              };
            }
            if (floor.id === partnerFloorId) {
              const newElements = [...floor.elements];
              newElements.splice(index, 0, newEl2);
              return {
                ...floor,
                elements: newElements.map((el, idx) => ({ ...el, order: idx + 1 }))
              };
            }
            return floor;
          });

          return { project: { ...state.project, floors: updatedFloors } };
        }
      }

      const updatedFloors = state.project.floors.map((floor) => {
        if (floor.id !== floorId) return floor;

        const existingCount = floor.elements.filter((el) => el.type === type).length;
        const newElement = createDefaultElement(type, ownerId, existingCount, index + 1);
        newElement.blockId = finalBlockId;

        const newElements = [...floor.elements];
        newElements.splice(index, 0, newElement);

        return {
          ...floor,
          elements: newElements.map((el, idx) => ({ ...el, order: idx + 1 }))
        };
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

  moveElementToFloorAtIndex: (elementId, fromFloorId, toFloorId, index, targetBlockId) => {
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
          
          const finalBlockId = floor.isBasement 
            ? 'shared' 
            : (targetBlockId || movedElement!.blockId || (state.project?.blocks && state.project.blocks.length > 0 ? state.project.blocks[0].id : undefined));

          const elementWithUpdatedBlock = {
            ...movedElement!,
            blockId: finalBlockId
          };

          newElements.splice(insertIdx, 0, elementWithUpdatedBlock);
          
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
      const allFloors = normalizeFloorNamesAndHeights([...activeFloors, newFloor]);

      return {
        project: {
          ...state.project,
          floors: allFloors,
        },
      };
    });
  },

  addDuplexFloor: (type) => {
    const { project } = get();
    if (!project) return;

    set((state) => {
      if (!state.project) return {};

      const floors = [...state.project.floors];
      
      if (type === 'normal') {
        const aboveGroundFloors = floors.filter(f => !f.isBasement && f.level >= 0).sort((a, b) => b.level - a.level);
        const maxLevel = aboveGroundFloors.length > 0 ? aboveGroundFloors[0].level : -1;

        const lowerLevel = maxLevel + 1;
        const upperLevel = maxLevel + 2;

        const lowerId = `floor_${generateId()}`;
        const upperId = `floor_${generateId()}`;

        const lowerFloor: Floor = {
          id: lowerId,
          name: lowerLevel === 0 ? 'Zemin Kat' : `${lowerLevel}. Normal Kat`,
          level: lowerLevel,
          isBasement: false,
          elements: [],
          heightMeter: lowerLevel === 0 ? 3.10 : 3.00,
          isDuplex: true,
          duplexType: 'lower',
          duplexPartnerFloorId: upperId,
        };

        const upperFloor: Floor = {
          id: upperId,
          name: 'Çatı Katı',
          level: upperLevel,
          isBasement: false,
          elements: [],
          heightMeter: 2.60,
          isDuplex: true,
          duplexType: 'upper',
          duplexPartnerFloorId: lowerId,
        };

        const updatedFloors = normalizeFloorNamesAndHeights([...floors, lowerFloor, upperFloor]);

        return {
          project: {
            ...state.project,
            floors: updatedFloors,
          }
        };
      } else {
        let zemin = floors.find(f => f.level === 0);
        if (!zemin) {
          zemin = {
            id: `floor_${generateId()}`,
            name: 'Zemin Kat',
            level: 0,
            isBasement: false,
            elements: [],
            heightMeter: 3.10,
          };
          floors.push(zemin);
        }

        let bodrum = floors.find(f => f.level === -1);
        const bodrumId = bodrum?.id || `floor_${generateId()}`;
        if (!bodrum) {
          bodrum = {
            id: bodrumId,
            name: '1. Bodrum Kat',
            level: -1,
            isBasement: true,
            elements: [],
            heightMeter: 3.20,
          };
          floors.push(bodrum);
        }

        const updatedFloors = floors.map(f => {
          if (f.id === zemin!.id) {
            return {
              ...f,
              isDuplex: true,
              duplexType: 'upper' as const,
              duplexPartnerFloorId: bodrumId,
            };
          }
          if (f.id === bodrumId) {
            return {
              ...f,
              isDuplex: true,
              duplexType: 'lower' as const,
              duplexPartnerFloorId: zemin!.id,
            };
          }
          return f;
        });

        const sorted = normalizeFloorNamesAndHeights(updatedFloors);

        return {
          project: {
            ...state.project,
            floors: sorted,
          }
        };
      }
    });
  },

  removeFloor: (floorId) => {
    set((state) => {
      if (!state.project) return {};



      const updatedFloors = normalizeFloorNamesAndHeights(state.project.floors.filter((f) => f.id !== floorId));
      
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

      const sortedFloors = normalizeFloorNamesAndHeights(floors);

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

  addLandownerShare: (share) => {
    set((state) => {
      if (!state.project) return {};
      
      const newShare: LandownerShare = {
        ...share,
        id: `ls_${generateId()}`,
      };

      const updatedShares = [...(state.project.landownerShares || []), newShare];
      const updatedProject = { ...state.project, landownerShares: updatedShares };
      
      return {
        project: {
          ...updatedProject,
          owners: syncLandownersToOwners(updatedProject)
        }
      };
    });
  },

  updateLandownerShare: (updatedShare) => {
    set((state) => {
      if (!state.project) return {};

      const updatedShares = (state.project.landownerShares || []).map((s) => (s.id === updatedShare.id ? updatedShare : s));
      const updatedProject = { ...state.project, landownerShares: updatedShares };

      return {
        project: {
          ...updatedProject,
          owners: syncLandownersToOwners(updatedProject)
        }
      };
    });
  },

  deleteLandownerShare: (id) => {
    set((state) => {
      if (!state.project) return {};

      const updatedShares = (state.project.landownerShares || []).filter((s) => s.id !== id);
      const updatedProject = { ...state.project, landownerShares: updatedShares };

      return {
        project: {
          ...updatedProject,
          owners: syncLandownersToOwners(updatedProject)
        }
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

    const floorsWithHeights = normalizeFloorNamesAndHeights(floors.map(f => ({
      ...f,
      heightMeter: f.heightMeter ?? getDefaultFloorHeight(f.name, f.level, f.isBasement)
    })));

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
        floors: normalizeFloorNamesAndHeights(isFreeform ? [] : reset.floors)
      };
      set({ project: initializedReset, loading: false, selectedElement: null, selectedFloorId: null });
    } catch (err: any) {
      set({ error: err.message || 'Proje sıfırlanırken hata oluştu', loading: false });
    }
  },

  addBlock: (name) => {
    set((state) => {
      if (!state.project) return {};
      const newBlock = { id: `block_${generateId()}`, name };
      const currentBlocks = state.project.blocks || [];
      
      let updatedBlocks = [...currentBlocks, newBlock];
      if (currentBlocks.length === 0) {
        const defaultBlock = { id: `block_default_${generateId()}`, name: 'A Blok' };
        updatedBlocks = [defaultBlock, newBlock];

        const updatedFloors = state.project.floors.map(floor => {
          if (floor.isBasement) return floor;
          const elements = floor.elements.map(el => ({
            ...el,
            blockId: el.blockId || defaultBlock.id
          }));
          return { ...floor, elements };
        });

        return {
          project: {
            ...state.project,
            blocks: updatedBlocks,
            floors: updatedFloors
          }
        };
      }

      return {
        project: {
          ...state.project,
          blocks: updatedBlocks,
        }
      };
    });
  },

  removeBlock: (blockId) => {
    set((state) => {
      if (!state.project) return {};
      const currentBlocks = state.project.blocks || [];
      const updatedBlocks = currentBlocks.filter(b => b.id !== blockId);

      const fallbackBlockId = updatedBlocks[0]?.id || undefined;
      const updatedFloors = state.project.floors.map((floor) => {
        const elements = floor.elements
          .map((el) => {
            if (el.blockId === blockId) {
              return { ...el, blockId: fallbackBlockId };
            }
            return el;
          });
        return { ...floor, elements };
      });

      return {
        project: {
          ...state.project,
          blocks: updatedBlocks.length > 0 ? updatedBlocks : undefined,
          floors: updatedFloors
        }
      };
    });
  },

  updateBlockName: (blockId, name) => {
    set((state) => {
      if (!state.project) return {};
      const currentBlocks = state.project.blocks || [];
      const updatedBlocks = currentBlocks.map(b => b.id === blockId ? { ...b, name } : b);
      return {
        project: {
          ...state.project,
          blocks: updatedBlocks
        }
      };
    });
  },

  toggleSharedBasement: (floorId) => {
    set((state) => {
      if (!state.project) return {};
      const updatedFloors = state.project.floors.map(f =>
        f.id === floorId ? { ...f, isSharedBasement: !f.isSharedBasement } : f
      );
      return {
        project: {
          ...state.project,
          floors: updatedFloors
        }
      };
    });
  }
}));
