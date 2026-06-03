<<<<<<< HEAD
import { Project } from "../types/project";

export interface ProjectStats {
  totalArea: number;
  landownerArea: number;
  contractorArea: number;
  landownerRatio: number;
  contractorRatio: number;
  totalUnits: number;
}

/**
 * Calculates statistical metrics for the given project.
 */
export const calculateProjectStats = (project: Project): ProjectStats => {
  let totalArea = 0;
  let landownerArea = 0;
  let contractorArea = 0;
  let totalUnits = 0;

  project.floors.forEach((floor) => {
    floor.units.forEach((unit) => {
      totalArea += unit.area;
      totalUnits += 1;
      if (unit.owner === "landowner") {
        landownerArea += unit.area;
      } else {
        contractorArea += unit.area;
=======
import { Project, Owner, Floor, BuildingElement } from '../types/project';

/**
 * Calculates the total construction area (sum of all gross areas of all elements in all floors)
 */
export const calculateTotalConstructionArea = (floors: Floor[]): number => {
  return floors.reduce((total, floor) => {
    return total + floor.elements.reduce((floorTotal, el) => floorTotal + el.grossM2, 0);
  }, 0);
};

/**
 * Element types that are NOT independent sections (bağımsız bölüm).
 * Stairs, elevators, parking, shelters and technical rooms are shared infrastructure.
 */
const NON_SECTION_TYPES = new Set(['stairs', 'elevator', 'parking', 'shelter', 'technical']);

/**
 * Calculates the total number of independent sections (bağımsız bölüm) across the building.
 * Excludes common infrastructure elements such as stairs, elevators, parking, shelters and technical rooms.
 */
export const calculateTotalSectionsCount = (floors: Floor[]): number => {
  return floors.reduce((total, floor) => {
    return total + floor.elements.filter((el) => !NON_SECTION_TYPES.has(el.type)).length;
  }, 0);
};

export interface OwnerAreaSummary {
  ownerId: string;
  name: string;
  color: string;
  type: 'contractor' | 'landowner' | 'common';
  totalGrossM2: number;
  totalNetM2: number;
  calculatedSharePercent: number; // Share of saleable area (excluding common)
}

/**
 * Calculates net, gross areas and percentages for all owners
 */
export const calculateOwnerSummaries = (
  owners: Owner[],
  floors: Floor[]
): OwnerAreaSummary[] => {
  // Initialize summaries
  const summaries: Record<string, Omit<OwnerAreaSummary, 'calculatedSharePercent'>> = {};
  
  owners.forEach((owner) => {
    summaries[owner.id] = {
      ownerId: owner.id,
      name: owner.name,
      color: owner.color,
      type: owner.type,
      totalGrossM2: 0,
      totalNetM2: 0,
    };
  });

  // Accumulate areas
  floors.forEach((floor) => {
    floor.elements.forEach((el) => {
      if (summaries[el.ownerId]) {
        summaries[el.ownerId].totalGrossM2 += el.grossM2;
        summaries[el.ownerId].totalNetM2 += el.netM2;
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
      }
    });
  });

<<<<<<< HEAD
  const landownerRatio = totalArea > 0 ? (landownerArea / totalArea) * 100 : 0;
  const contractorRatio = totalArea > 0 ? (contractorArea / totalArea) * 100 : 0;

  return {
    totalArea: Number(totalArea.toFixed(2)),
    landownerArea: Number(landownerArea.toFixed(2)),
    contractorArea: Number(contractorArea.toFixed(2)),
    landownerRatio: Number(landownerRatio.toFixed(1)),
    contractorRatio: Number(contractorRatio.toFixed(1)),
    totalUnits
  };
};

export const getTotalArea = (project: Project): number => {
  return Number(project.floors.reduce((total, floor) => 
    total + floor.units.reduce((sum, u) => sum + u.area, 0), 0).toFixed(2));
};

export const getOwnerArea = (project: Project, owner: "landowner" | "contractor"): number => {
  return Number(project.floors.reduce((total, floor) => 
    total + floor.units.filter(u => u.owner === owner).reduce((sum, u) => sum + u.area, 0), 0).toFixed(2));
};

export const getOwnerRatio = (project: Project, owner: "landowner" | "contractor"): number => {
  const total = getTotalArea(project);
  if (total === 0) return 0;
  return Number(((getOwnerArea(project, owner) / total) * 100).toFixed(1));
};

export const getUnitsByOwner = (project: Project, owner: "landowner" | "contractor") => {
  const list: { floorName: string; no: string; type: string; area: number }[] = [];
  const sortedFloors = [...project.floors].sort((a, b) => b.order - a.order);
  sortedFloors.forEach(floor => {
    floor.units.forEach(unit => {
      if (unit.owner === owner) {
        list.push({
          floorName: floor.name,
          no: unit.no,
          type: unit.type,
          area: unit.area
        });
      }
    });
  });
  return list;
};

export const generateWrittenShareText = (project: Project): string => {
  const totalArea = getTotalArea(project);
  const landownerArea = getOwnerArea(project, "landowner");
  const contractorArea = getOwnerArea(project, "contractor");
  const landownerRatio = getOwnerRatio(project, "landowner");
  const contractorRatio = getOwnerRatio(project, "contractor");
  const totalUnitsCount = project.floors.reduce((sum, f) => sum + f.units.length, 0);

  const formatUnitText = (type: string) => {
    switch (type) {
      case "shop": return "Dükkan";
      case "storage": return "Depo";
      case "roof": return "Çatı Piyesi";
      case "office": return "Ofis";
      case "apartment":
      default: return "Daire";
    }
  };

  const landownerUnits = getUnitsByOwner(project, "landowner")
    .map(u => `${u.floorName} No ${u.no} (${formatUnitText(u.type)}, ${u.area} m²)`)
    .join(", ");

  const contractorUnits = getUnitsByOwner(project, "contractor")
    .map(u => `${u.floorName} No ${u.no} (${formatUnitText(u.type)}, ${u.area} m²)`)
    .join(", ");

  return `Bu teklif dokümanı, ${project.name} projesi kapsamında hazırlanmıştır. Projede toplam ${totalUnitsCount} adet bağımsız bölüm ve toplam ${totalArea.toLocaleString("tr-TR")} m² alan bulunmaktadır.

Yapılan paylaşım planına göre arsa sahibine ${landownerArea.toLocaleString("tr-TR")} m² alan ayrılmış olup bu değer toplam alanın %${landownerRatio} oranına karşılık gelmektedir. Müteahhit firmaya ise ${contractorArea.toLocaleString("tr-TR")} m² alan ayrılmış olup bu değer toplam alanın %${contractorRatio} oranına karşılık gelmektedir.

Müteahhit firmasına ayrılan bağımsız bölümler: ${contractorUnits || "Bulunmamaktadır."}

Arsa sahibine ayrılan bağımsız bölümler: ${landownerUnits || "Bulunmamaktadır."}`;
=======
  // Calculate totals for ratio (excluding common area by default to calculate commercial share)
  const totalSaleableGross = Object.values(summaries)
    .filter((s) => s.type !== 'common')
    .reduce((sum, s) => sum + s.totalGrossM2, 0);

  return Object.values(summaries).map((s) => {
    let share = 0;
    if (s.type !== 'common' && totalSaleableGross > 0) {
      share = (s.totalGrossM2 / totalSaleableGross) * 100;
    }
    return {
      ...s,
      calculatedSharePercent: Number(share.toFixed(2)),
    };
  });
};

/**
 * Convenience function to get direct contractor vs landowner ratios based on actual element allocations
 */
export const calculateOfferShares = (owners: Owner[], floors: Floor[]) => {
  const summaries = calculateOwnerSummaries(owners, floors);
  
  const contractorGross = summaries
    .filter((s) => s.type === 'contractor')
    .reduce((sum, s) => sum + s.totalGrossM2, 0);
    
  const landownersGross = summaries
    .filter((s) => s.type === 'landowner')
    .reduce((sum, s) => sum + s.totalGrossM2, 0);

  const totalSaleable = contractorGross + landownersGross;
  
  if (totalSaleable === 0) {
    return { contractorShare: 50, landownerShare: 50 };
  }

  return {
    contractorShare: Number(((contractorGross / totalSaleable) * 100).toFixed(2)),
    landownerShare: Number(((landownersGross / totalSaleable) * 100).toFixed(2)),
  };
};

/**
 * Calculates element width percentages for horizontal division in SVG rendering
 */
export const getElementWidthRatios = (elements: BuildingElement[]): number[] => {
  if (elements.length === 0) return [];
  
  const totalGross = elements.reduce((sum, el) => sum + el.grossM2, 0);
  if (totalGross === 0) {
    return elements.map(() => 100 / elements.length);
  }

  return elements.map((el) => (el.grossM2 / totalGross) * 100);
};

export const getFloorTotalGrossArea = (floor: Floor): number => {
  return floor.elements.reduce((sum, el) => sum + (Number(el.grossM2) || 0), 0);
};

export const getElementWidthPercent = (element: BuildingElement, floor: Floor): number => {
  const total = getFloorTotalGrossArea(floor);
  if (!total) return 100 / Math.max(floor.elements.length, 1);
  return (Number(element.grossM2) / total) * 100;
};

export const getElementRatioInFloor = (element: BuildingElement, floor: Floor): number => {
  const total = getFloorTotalGrossArea(floor);
  if (!total) return 1 / Math.max(floor.elements.length, 1);
  return Number(element.grossM2) / total;
};

/**
 * Normalizes element widths based on their grossM2 ratio while enforcing a minimum width.
 * If minWidth cannot be satisfied for all elements, they are distributed equally or proportionally downscaled.
 */
export const normalizeElementWidths = (
  elements: BuildingElement[],
  containerWidth: number,
  minWidthPx: number = 80
): number[] => {
  if (elements.length === 0) return [];
  
  const totalGross = elements.reduce((sum, el) => sum + (Number(el.grossM2) || 0), 0);
  
  let initialWidths: number[] = [];
  if (totalGross === 0) {
    const defaultW = containerWidth / elements.length;
    initialWidths = elements.map(() => defaultW);
  } else {
    initialWidths = elements.map((el) => ((Number(el.grossM2) || 0) / totalGross) * containerWidth);
  }

  // Determine which elements need to be bumped up to minWidthPx
  let remainingWidth = containerWidth;
  let remainingGross = totalGross;
  
  const finalWidths = [...initialWidths];
  const lockedIndices = new Set<number>();
  
  // First pass: lock elements that are too small
  for (let i = 0; i < finalWidths.length; i++) {
    if (finalWidths[i] < minWidthPx) {
      finalWidths[i] = minWidthPx;
      lockedIndices.add(i);
      remainingWidth -= minWidthPx;
      remainingGross -= (Number(elements[i].grossM2) || 0);
    }
  }
  
  // If remaining width is negative or zero, we have too many elements for the container at minWidth
  if (remainingWidth <= 0) {
     return elements.map(() => containerWidth / elements.length);
  }
  
  // Second pass: distribute remaining width among unlocked elements proportionally
  if (lockedIndices.size > 0 && lockedIndices.size < elements.length) {
    for (let i = 0; i < finalWidths.length; i++) {
      if (!lockedIndices.has(i)) {
        if (remainingGross > 0) {
          finalWidths[i] = ((Number(elements[i].grossM2) || 0) / remainingGross) * remainingWidth;
        } else {
          finalWidths[i] = remainingWidth / (elements.length - lockedIndices.size);
        }
      }
    }
  }

  return finalWidths;
};

export interface ElementVisualCoords {
  x: number;
  y: number;
  width: number;
  height: number;
  isRoof: boolean;
}

export const computeElementCoords = (
  project: Project,
  buildingLeft: number,
  buildingWidth: number,
  groundY: number,
  scale: number,
  minWidthPx: number = 80,
  gapWidth: number = 80
): Record<string, ElementVisualCoords> => {
  const coords: Record<string, ElementVisualCoords> = {};
  if (!project.floors || project.floors.length === 0) return coords;

  const floors = project.floors;
  const aboveGroundFloors = floors.filter(f => !f.isBasement && f.level >= 0).sort((a, b) => a.level - b.level);
  const basementFloors = floors.filter(f => f.isBasement).sort((a, b) => b.level - a.level);

  const bottomKots: Record<string, number> = {};
  const topKots: Record<string, number> = {};

  let currentBottom = 0;
  aboveGroundFloors.forEach(f => {
    bottomKots[f.id] = currentBottom;
    topKots[f.id] = currentBottom + (f.heightMeter ?? 3.0);
    currentBottom = topKots[f.id];
  });

  let currentTop = 0;
  basementFloors.forEach(f => {
    topKots[f.id] = currentTop;
    bottomKots[f.id] = currentTop - (f.heightMeter ?? 3.2);
    currentTop = bottomKots[f.id];
  });

  const sortedFloors = [...floors].sort((a, b) => b.level - a.level);

  const activeBlocks = project.blocks && project.blocks.length > 1 ? project.blocks : [];
  const numBlocks = activeBlocks.length;

  sortedFloors.forEach((floor, idx) => {
    const isTop = idx === 0;
    const isRoofFloor = isTop && (floor.elements.some(el => el.type === 'penthouse') || floor.name.toLowerCase().includes('çatı') || (floor.isDuplex && floor.duplexType === 'upper'));

    const y = groundY - topKots[floor.id] * scale;
    const h = (floor.heightMeter ?? 3.0) * scale;
    const height = isRoofFloor ? h : h - 5;

    // Shared layout for basements, single block config, or shared basement floors
    if (floor.isBasement || floor.level < 0 || numBlocks <= 1 || (floor.isSharedBasement && numBlocks > 1)) {
      let elWidths: number[];
      if (isRoofFloor) {
        const count = floor.elements.length;
        const widthRatio = buildingWidth / 620;
        const baseWidth = (count === 1 ? 180 : (count === 2 ? 140 : 100)) * widthRatio;
        elWidths = floor.elements.map(() => baseWidth);
      } else {
        elWidths = normalizeElementWidths(floor.elements, buildingWidth, minWidthPx);
      }
      const totalWidth = elWidths.reduce((sum, w) => sum + w, 0);

      let currentX = isRoofFloor 
        ? buildingLeft + (buildingWidth - totalWidth) / 2 
        : buildingLeft;

      floor.elements.forEach((el, elIdx) => {
        const elWidth = elWidths[elIdx];
        coords[el.id] = {
          x: currentX,
          y,
          width: elWidth,
          height,
          isRoof: isRoofFloor
        };
        currentX += elWidth;
      });
    } else {
      // Multi-block layout for above-ground floors
      const blockWidth = (buildingWidth - (numBlocks - 1) * gapWidth) / numBlocks;

      activeBlocks.forEach((block, blockIdx) => {
        const blockElements = floor.elements.filter(el => {
          if (el.blockId === block.id) return true;
          if (!el.blockId || !activeBlocks.some(b => b.id === el.blockId)) {
            return blockIdx === 0;
          }
          return false;
        });

        let elWidths: number[];
        if (isRoofFloor) {
          const count = blockElements.length;
          const widthRatio = blockWidth / 620;
          const baseWidth = (count === 1 ? 180 : (count === 2 ? 140 : 100)) * widthRatio;
          elWidths = blockElements.map(() => baseWidth);
        } else {
          elWidths = normalizeElementWidths(blockElements, blockWidth, minWidthPx);
        }
        const totalWidth = elWidths.reduce((sum, w) => sum + w, 0);

        const blockLeft = buildingLeft + blockIdx * (blockWidth + gapWidth);
        let currentX = isRoofFloor 
          ? blockLeft + (blockWidth - totalWidth) / 2 
          : blockLeft;

        blockElements.forEach((el, elIdx) => {
          const elWidth = elWidths[elIdx];
          coords[el.id] = {
            x: currentX,
            y,
            width: elWidth,
            height,
            isRoof: isRoofFloor
          };
          currentX += elWidth;
        });
      });
    }
  });

  return coords;
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
};
