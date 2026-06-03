// ─── Profit Analysis Types ────────────────────────────────────────────────────

export interface ProfitAnalysisInput {
  projectId?: string;
  projectName?: string;

  // Alan bilgileri (teklif modülünden veya manuel)
  totalConstructionArea: number;     // Toplam inşaat alanı (ortak dahil)
  commonArea: number;                // Ortak/teknik alanlar
  contractorSellableArea: number;    // Müteahhite kalan satılabilir brüt m²
  totalShareableArea: number;        // Toplam paylaşılabilir alan (ortak hariç)

  // Temel maliyet
  constructionCostPerM2: number;     // m² inşaat maliyeti (TL/m²)

  // Satış fiyatı
  salePricePerM2: number;            // Brüt m² satış fiyatı (TL/m²)

  // Tip bazlı satış fiyatları (detaylı mod)
  apartmentSalePricePerM2?: number;
  shopSalePricePerM2?: number;
  officeSalePricePerM2?: number;
  warehouseSalePricePerM2?: number;
  parkingPricePerUnit?: number;

  // Ek gelirler
  shopRevenue?: number;
  parkingRevenue?: number;
  warehouseRevenue?: number;
  terraceBonus?: number;

  // Detaylı gider kalemleri (opsiyonel)
  excavationCost?: number;            // Hafriyat gideri
  roughConstructionCost?: number;     // Kaba inşaat gideri
  fineWorksCost?: number;             // İnce işler gideri
  mechanicalElectricalCost?: number;  // Mekanik/elektrik giderleri
  projectAndPermitCost?: number;      // Mimari/statik/proje giderleri
  officialFeesCost?: number;          // Yapı denetim/ruhsat/harç tahmini
  siteGeneralCost?: number;           // Şantiye genel giderleri
  financingCost?: number;             // Finansman gideri
  marketingCost?: number;             // Pazarlama/satış giderleri
  contingencyRate?: number;           // Beklenmeyen gider payı (%)

  // Hedef kâr
  targetProfitRate?: number;          // Hedef kâr marjı (%)

  // Hizmet Bedeli / Komisyon
  serviceProviderName?: string;
  serviceFeeAmount: number;            // Kullanıcının girdiği hizmet bedeli tutarı (TL)

  // Mod
  detailedMode: boolean;
  detailedCostMode: boolean;          // Detaylı gider modeli açık mı
}

export interface ProfitAnalysisResult {
  // Maliyet
  baseConstructionCost: number;       // Temel inşaat maliyeti
  extraCosts: number;                 // Ek gider kalemleri toplamı
  contingencyCost: number;            // Beklenmeyen gider payı
  totalCost: number;                  // Toplam gider

  // Gelir
  estimatedRevenue: number;           // Tahmini satış geliri
  additionalRevenue: number;          // Ek gelirler (dükkan, otopark vb.)
  totalRevenue: number;               // Toplam gelir

  // Kâr/Zarar
  grossProfit: number;                // Brüt kâr/zarar
  profitMargin: number;               // Kâr marjı (%)
  returnOnCost: number;               // Maliyet üzerinden getiri (%)

  // Eşik değerler
  breakEvenSalePricePerM2: number;    // Başabaş satış fiyatı
  targetSalePricePerM2: number;       // Hedef kâr için gerekli satış fiyatı

  // Risk
  riskLevel: 'low' | 'medium' | 'high';
  contractorRatioWarning: boolean;    // Müteahhit payı uyarısı

  // Hizmet Bedeli / Komisyon Sonuçları
  serviceFeeAmount: number;                    // Kullanıcı girişi (= input.serviceFeeAmount)
  serviceFeeRateCalculated: number;            // Otomatik hesaplanan oran (% cinsinden)
  netProfitAfterServiceFee: number;
  netProfitMarginAfterServiceFee: number;
  serviceFeeStatus: 'below_range' | 'in_range' | 'above_range' | 'not_applicable';
  serviceFeeWarning?: string;
}

export interface ScenarioResult {
  label: string;
  description: string;
  totalCost: number;
  totalRevenue: number;
  grossProfit: number;
  profitMargin: number;
  returnOnCost: number;
  salePricePerM2: number;
  constructionCostPerM2: number;
  riskLevel: 'low' | 'medium' | 'high';

  // Hizmet Bedeli / Komisyon Sonuçları
  serviceFeeAmount: number;
  serviceFeeRateCalculated: number;
  netProfitAfterServiceFee: number;
  netProfitMarginAfterServiceFee: number;
}

export type RiskLevel = 'low' | 'medium' | 'high';
