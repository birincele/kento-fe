<<<<<<< HEAD
export type UnitType = "apartment" | "shop" | "roof" | "storage" | "office";
export type OwnershipType = "landowner" | "contractor";

export interface Unit {
  id: string;
  no: string;
  type: UnitType;
  area: number; // m²
  owner: OwnershipType;
=======
export type OwnerType = 'contractor' | 'landowner' | 'common';

export interface LandownerShare {
  id: string;
  name: string;
  oldSharePercent: number;
  oldGrossM2: number;
  isActive: boolean;
}

export interface Owner {
  id: string;
  name: string;
  type: OwnerType;
  color: string; // Hex color code
}

export type ElementType =
  | 'apartment'  // Daire
  | 'terrace'    // Teras
  | 'shop'       // Dükkan
  | 'duplex'     // Dubleks
  | 'office'     // Ofis
  | 'warehouse'  // Depo
  | 'penthouse'  // Çatı Piyesi
  | 'balcony'    // Balkon
  // Ortak / Teknik
  | 'stairs'     // Merdiven
  | 'parking'    // Otopark
  | 'elevator'   // Asansör
  | 'shelter'    // Sığınak
  | 'hallway'    // Kat Holü
  | 'shaft'      // Şaft
  | 'common'     // Ortak Alan
  | 'technical'; // Teknik Alan

export interface BuildingElement {
  id: string;
  name: string; // e.g. "Daire 3", "Merdiven"
  type: ElementType;
  grossM2: number;
  netM2: number;
  facade: string; // e.g. "Kuzey", "Güney-Doğu", "Ortak"
  ownerId: string; // References Owner.id
  hasBalcony: boolean;
  note: string;
  order: number; // Sorting order in the floor
  roomLayout?: string; // e.g. "1+1", "2+1", "3+1"
  includeInShareCalculation?: boolean; // independent -> true, common/technical -> false
  linkedElementId?: string; // Paired element reference for duplexes
  blockId?: string; // References Project.blocks[].id or 'shared'
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
}

export interface Floor {
  id: string;
<<<<<<< HEAD
  name: string;
  order: number; // -1 for Bodrum, 0 for Zemin, 1 for 1. Normal, etc.
  units: Unit[];
=======
  name: string; // e.g. "1. Bodrum Kat", "Zemin Kat", "3. Normal Kat"
  level: number; // Negative for basement, 0 for ground, positive for normal floors
  isBasement: boolean;
  elements: BuildingElement[];
  heightMeter: number;
  isDuplex?: boolean;
  duplexType?: 'upper' | 'lower';
  duplexPartnerFloorId?: string;
  isSharedBasement?: boolean; // Çok bloklu yapıda tüm blokları kapsayan ortak bodrum (otopark, sığınak vb.)
}

export interface ZoningInfo {
  emsal: string; // Emsal / KAKS
  taks: string;  // TAKS
  katAdedi: string; // Kat adedi
  yapiNizami: string; // Yapı nizamı
  cekmeMesafeleri: string; // Çekme mesafeleri
  imarNotu: string; // İmar notu
}

export interface Offer {
  id: string;
  name: string; // e.g. "Teklif A", "Teklif B"
  contractorSharePercent: number; // e.g. 45
  landOwnerSharePercent: number;  // e.g. 55
  note: string;
}

export type FacadeTheme = 'modern' | 'minimal' | 'classic' | 'glass-balcony' | 'commercial' | 'luxury';

export interface FacadeConfig {
  theme: FacadeTheme;
  colors: {
    main: string;
    balcony: string;
    glass: string;
    ground: string;
  };
}

export interface GroundPoint {
  id: string;
  xPercent: number; // 0-100
  yOffsetMeter: number; // meter offset from flat zemin kotu (±0.00)
}

export interface GroundLineConfig {
  points: GroundPoint[];
}

export interface BlockConfig {
  id: string;
  name: string;
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
}

export interface Project {
  id: string;
  name: string;
<<<<<<< HEAD
  companyName: string;
  companyLogoUrl?: string;
  landOwnerName: string;
  contractorName: string;
  templateType: string; // "kata_2", "kata_3", "dukkan_ust_2"
  floors: Floor[];
=======
  city: string;
  district: string;
  blockNo: string;  // Ada
  sheetNo: string;  // Pafta
  parcelNo: string; // Parsel
  landArea: number; // Arsa Alanı
  contractorCompany: string; // Müteahhit Firma
  date: string;
  zoningInfo: ZoningInfo;
  offers: Offer[];
  activeOfferId: string; // Currently active offer
  owners: Owner[];
  floors: Floor[];
  facadeConfig?: FacadeConfig; // Optional facade config
  groundLine?: GroundLineConfig; // Optional ground line configuration
  blocks?: BlockConfig[]; // Optional list of blocks/towers
  landownerShares?: LandownerShare[]; // New tab for managing landowners
  showLandownerComparisonInReport?: boolean; // Global setting for report inclusion
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
}
