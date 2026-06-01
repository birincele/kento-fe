import { Project, Floor, BuildingElement, Owner } from '../types/project';
import { calculateOwnerSummaries, calculateTotalConstructionArea } from './calculations';

export interface PdfAreaRow {
  floorName: string;
  elementName: string;
  type: string;
  grossM2: number;
  netM2: number;
  ownerName: string;
  ownerColor: string;
  facade: string;
  hasBalcony: string;
  isCommon: string;
  includeInShare: string;
}

export interface PdfRightsHolderSummaryRow {
  ownerName: string;
  ownerColor: string;
  ownerLetter: string;
  totalGrossM2: number;
  sharePercent: number;
  sectionsReceived: string;
  note: string;
}

export interface ProjectAreaSummary {
  totalGrossArea: number;
  shareableArea: number;
  totalCommonArea: number;
  contractorPayM2: number;
  contractorRatio: number;
  landownerPayM2: number;
  landownerRatio: number;
}

const COMMON_TYPES = new Set([
  'stairs',
  'parking',
  'elevator',
  'shelter',
  'hallway',
  'common',
  'technical'
]);

const TYPE_LABELS: Record<string, string> = {
  apartment: 'Daire',
  terrace: 'Teras',
  shop: 'Dükkan',
  duplex: 'Dubleks',
  office: 'Ofis',
  warehouse: 'Depo',
  penthouse: 'Çatı Piyesi',
  balcony: 'Balkon',
  stairs: 'Merdiven',
  parking: 'Otopark',
  elevator: 'Asansör',
  shelter: 'Sığınak',
  hallway: 'Kat Holü',
  shaft: 'Şaft',
  common: 'Ortak Alan',
  technical: 'Teknik Alan',
};

export const getPdfAreaRows = (project: Project): PdfAreaRow[] => {
  const rows: PdfAreaRow[] = [];
  
  // Sort floors from top down or by level DESC
  const sortedFloors = [...project.floors].sort((a, b) => b.level - a.level);

  sortedFloors.forEach((floor) => {
    floor.elements.forEach((el) => {
      const owner = project.owners.find((o) => o.id === el.ownerId);
      const isCommon = COMMON_TYPES.has(el.type) || el.ownerId === 'common' || owner?.type === 'common';
      const includeInShare = el.includeInShareCalculation ?? !isCommon;



      rows.push({
        floorName: floor.name,
        elementName: el.name,
        type: TYPE_LABELS[el.type] || el.type,
        grossM2: el.grossM2,
        netM2: el.netM2,
        ownerName: owner?.name || 'Belirtilmemiş',
        ownerColor: owner?.color || '#cbd5e1',
        facade: el.facade && el.facade !== 'none' ? el.facade : '-',
        hasBalcony: el.hasBalcony ? 'Var' : 'Yok',
        isCommon: isCommon ? 'Evet' : 'Hayır',
        includeInShare: includeInShare ? 'Evet' : 'Hayır',
      });
    });
  });

  return rows;
};

export const getRightsHolderSummaryRows = (project: Project): PdfRightsHolderSummaryRow[] => {
  const summaries = calculateOwnerSummaries(project.owners, project.floors)
    .filter((s) => s.type !== 'common');
  
  return summaries.map((s) => {
    // Collect list of sections this owner received
    const sections: string[] = [];
    project.floors.forEach((floor) => {
      floor.elements.forEach((el) => {
        if (el.ownerId === s.ownerId) {
          sections.push(`${floor.name} ${el.name}`);
        }
      });
    });

    const owner = project.owners.find((o) => o.id === s.ownerId);
    const letter = owner?.name ? owner.name.charAt(0).toUpperCase() : '?';

    return {
      ownerName: s.name,
      ownerColor: s.color,
      ownerLetter: letter,
      totalGrossM2: s.totalGrossM2,
      sharePercent: s.calculatedSharePercent,
      sectionsReceived: sections.length > 0 ? sections.join(', ') : 'Bölüm atanmadı',
      note: s.type === 'contractor' ? 'Müteahhit payı bağımsız bölümleri' : s.type === 'common' ? 'Ortak kullanım alanları' : 'Hak sahibi bağımsız bölümleri',
    };
  });
};

export const getProjectAreaSummary = (project: Project): ProjectAreaSummary => {
  const totalGrossArea = calculateTotalConstructionArea(project.floors);
  
  let totalCommonArea = 0;
  let shareableArea = 0;

  project.floors.forEach((floor) => {
    floor.elements.forEach((el) => {
      const owner = project.owners.find((o) => o.id === el.ownerId);
      const isCommon = COMMON_TYPES.has(el.type) || el.ownerId === 'common' || owner?.type === 'common';
      if (isCommon) {
        totalCommonArea += el.grossM2;
      } else {
        shareableArea += el.grossM2;
      }
    });
  });

  // Calculate contractor vs landowner shares based on active offer or actual shares
  const activeOffer = project.offers.find(o => o.id === project.activeOfferId) || project.offers[0];
  const contractorRatio = activeOffer.contractorSharePercent;
  const landownerRatio = activeOffer.landOwnerSharePercent;

  const contractorPayM2 = Number(((shareableArea * contractorRatio) / 100).toFixed(2));
  const landownerPayM2 = Number(((shareableArea * landownerRatio) / 100).toFixed(2));

  return {
    totalGrossArea,
    shareableArea,
    totalCommonArea,
    contractorPayM2,
    contractorRatio,
    landownerPayM2,
    landownerRatio,
  };
};
