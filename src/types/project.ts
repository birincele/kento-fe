export type UnitType = "apartment" | "shop" | "roof" | "storage" | "office";
export type OwnershipType = "landowner" | "contractor";

export interface Unit {
  id: string;
  no: string;
  type: UnitType;
  area: number; // m²
  owner: OwnershipType;
}

export interface Floor {
  id: string;
  name: string;
  order: number; // -1 for Bodrum, 0 for Zemin, 1 for 1. Normal, etc.
  units: Unit[];
}

export interface Project {
  id: string;
  name: string;
  companyName: string;
  companyLogoUrl?: string;
  landOwnerName: string;
  contractorName: string;
  templateType: string; // "kata_2", "kata_3", "dukkan_ust_2"
  floors: Floor[];
}
