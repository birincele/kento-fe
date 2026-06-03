import { Project, Floor, Unit, UnitType } from "../types/project";

// Unique ID generator for client-side state
export const generateId = () => Math.random().toString(36).substring(2, 9);

// Standard Templates
export const TEMPLATE_OPTIONS = [
  { id: "kata_2", name: "Katta 2 Daire", description: "Her katta 2 bağımsız daire bulunur." },
  { id: "kata_3", name: "Katta 3 Daire", description: "Her katta 3 bağımsız daire bulunur." },
  { id: "kata_4", name: "Katta 4 Daire", description: "Her katta 4 bağımsız daire bulunur." },
  { id: "dukkan_ust_2", name: "Zemin Dükkan + Üstte 2 Daire", description: "Zemin katta dükkanlar, üst katlarda 2'şer daire bulunur." },
  { id: "dukkan_ust_4", name: "Zemin Dükkan + Üstte 4 Daire", description: "Zemin katta dükkanlar, üst katlarda 4'er daire bulunur." },
  { id: "cati_piyesli", name: "Çatı Piyesli Bina", description: "En üst katta çatı piyesi daireleri yer alır." },
  { id: "bodrum_zemin_normal", name: "Bodrum + Zemin + Normal Kat", description: "Bodrumda depolar, zeminde dükkanlar ve üstte daireler bulunur." },
  { id: "karma_plan", name: "Karma Plan", description: "Kullanıcının her kat için bağımsız bölüm sayısını serbestçe belirleyebildiği plan." }
];

/**
 * Generates unit list for a specific floor.
 */
export const createUnits = (
  floorOrder: number,
  count: number,
  type: UnitType,
  startNo: number,
  defaultArea: number = 100
): Unit[] => {
  return Array.from({ length: count }, (_, i) => {
    const unitNo = startNo + i;
    // Alternate landowner and contractor in a pattern
    const owner = (unitNo % 2 === 0) ? "landowner" : "contractor";
    return {
      id: `unit-${generateId()}`,
      no: String(unitNo),
      type,
      area: defaultArea,
      owner
    };
  });
};

/**
 * Builds standard floors based on a template type.
 */
export const generateFloorsFromTemplate = (templateType: string): Floor[] => {
  const floors: Floor[] = [];

  switch (templateType) {
    case "kata_3":
      // Katta 3 Daire
      floors.push({
        id: `floor-${generateId()}`,
        name: "Çatı Katı",
        order: 3,
        units: createUnits(3, 3, "roof", 10, 90)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 3, "apartment", 7, 110)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 3, "apartment", 4, 110)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 3, "apartment", 1, 100)
      });
      break;

    case "kata_4":
      // Katta 4 Daire
      floors.push({
        id: `floor-${generateId()}`,
        name: "Çatı Katı",
        order: 3,
        units: createUnits(3, 4, "roof", 13, 90)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 4, "apartment", 9, 105)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 4, "apartment", 5, 105)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 4, "apartment", 1, 100)
      });
      break;

    case "dukkan_ust_2":
      // Zemin Dükkan + Üstte 2 Daire
      floors.push({
        id: `floor-${generateId()}`,
        name: "Çatı Katı",
        order: 3,
        units: createUnits(3, 2, "roof", 7, 85)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 2, "apartment", 5, 115)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 2, "apartment", 3, 115)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 2, "shop", 1, 140)
      });
      break;

    case "dukkan_ust_4":
      // Zemin Dükkan + Üstte 4 Daire
      floors.push({
        id: `floor-${generateId()}`,
        name: "Çatı Katı",
        order: 3,
        units: createUnits(3, 4, "roof", 13, 85)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 4, "apartment", 9, 110)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 4, "apartment", 5, 110)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 4, "shop", 1, 130)
      });
      break;

    case "cati_piyesli":
      // Çatı Piyesli Bina
      floors.push({
        id: `floor-${generateId()}`,
        name: "Çatı Katı",
        order: 3,
        units: createUnits(3, 2, "roof", 7, 120)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 2, "apartment", 5, 105)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 2, "apartment", 3, 105)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 2, "apartment", 1, 100)
      });
      break;

    case "bodrum_zemin_normal":
      // Bodrum + Zemin + Normal Kat
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 2, "apartment", 7, 105)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 2, "apartment", 5, 105)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 2, "shop", 3, 125)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Bodrum Kat",
        order: -1,
        units: createUnits(-1, 2, "storage", 1, 80)
      });
      break;

    case "karma_plan":
      // Karma Plan (Start with standard and customize in sidebar)
      floors.push({
        id: `floor-${generateId()}`,
        name: "Çatı Katı",
        order: 3,
        units: createUnits(3, 2, "roof", 7, 85)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 2, "apartment", 5, 115)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 2, "apartment", 3, 115)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 2, "apartment", 1, 100)
      });
      break;

    case "kata_2":
    default:
      // Katta 2 Daire (Default)
      floors.push({
        id: `floor-${generateId()}`,
        name: "Çatı Katı",
        order: 3,
        units: createUnits(3, 2, "roof", 7, 85)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "2. Normal Kat",
        order: 2,
        units: createUnits(2, 2, "apartment", 5, 115)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "1. Normal Kat",
        order: 1,
        units: createUnits(1, 2, "apartment", 3, 115)
      });
      floors.push({
        id: `floor-${generateId()}`,
        name: "Zemin Kat",
        order: 0,
        units: createUnits(0, 2, "apartment", 1, 100)
      });
      break;
  }

  return floors;
};

/**
 * Creates a fully populated project from a template.
 */
export const generateProjectFromTemplate = (templateType: string): Omit<Project, "name" | "companyName" | "landOwnerName" | "contractorName" | "companyLogoUrl"> => {
  return {
    id: `proj-${generateId()}`,
    templateType,
    floors: generateFloorsFromTemplate(templateType)
  };
};

/**
 * Returns the default demo dataset requested by the user.
 */
export const getDemoProject = (): Project => {
  return {
    id: "demo-project-id",
    name: "Kentiva Örnek Kentsel Dönüşüm Projesi",
    companyName: "Demo İnşaat Ltd. Şti.",
    companyLogoUrl: "https://images.unsplash.com/photo-1545235617-9465d2a55698?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    landOwnerName: "Ahmet Yılmaz & Hissedarları",
    contractorName: "Seçkin Yapı A.Ş.",
    templateType: "kata_2",
    floors: [
      {
        id: "floor-3",
        name: "Çatı Katı",
        order: 3,
        units: [
          { id: "unit-7", no: "7", type: "roof", area: 85, owner: "landowner" },
          { id: "unit-8", no: "8", type: "roof", area: 85, owner: "contractor" }
        ]
      },
      {
        id: "floor-2",
        name: "2. Normal Kat",
        order: 2,
        units: [
          { id: "unit-5", no: "5", type: "apartment", area: 115, owner: "contractor" },
          { id: "unit-6", no: "6", type: "apartment", area: 115, owner: "landowner" }
        ]
      },
      {
        id: "floor-1",
        name: "1. Normal Kat",
        order: 1,
        units: [
          { id: "unit-3", no: "3", type: "apartment", area: 115, owner: "landowner" },
          { id: "unit-4", no: "4", type: "apartment", area: 115, owner: "contractor" }
        ]
      },
      {
        id: "floor-0",
        name: "Zemin Kat",
        order: 0,
        units: [
          { id: "unit-1", no: "1", type: "shop", area: 130, owner: "landowner" },
          { id: "unit-2", no: "2", type: "shop", area: 130, owner: "contractor" }
        ]
      }
    ]
  };
};
