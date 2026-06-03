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
      }
    });
  });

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
};
