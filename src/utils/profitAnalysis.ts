import {
  ProfitAnalysisInput,
  ProfitAnalysisResult,
  ScenarioResult,
  RiskLevel,
} from '../types/profitAnalysis';

// ─── Para formatı ─────────────────────────────────────────────────────────────
export const formatCurrency = (value: number): string => {
  return '₺' + Math.round(value).toLocaleString('tr-TR');
};

export const formatM2 = (value: number): string => {
  return value.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' m²';
};

export const formatPercent = (value: number): string => {
  return '%' + value.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
};

// ─── Temel inşaat maliyeti ────────────────────────────────────────────────────
export const calculateBaseConstructionCost = (input: ProfitAnalysisInput): number => {
  return input.totalConstructionArea * input.constructionCostPerM2;
};

// ─── Ek gider kalemleri (detaylı mod) ────────────────────────────────────────
export const calculateExtraCosts = (input: ProfitAnalysisInput): number => {
  if (!input.detailedCostMode) return 0;
  return (
    (input.excavationCost ?? 0) +
    (input.roughConstructionCost ?? 0) +
    (input.fineWorksCost ?? 0) +
    (input.mechanicalElectricalCost ?? 0) +
    (input.projectAndPermitCost ?? 0) +
    (input.officialFeesCost ?? 0) +
    (input.siteGeneralCost ?? 0) +
    (input.financingCost ?? 0) +
    (input.marketingCost ?? 0)
  );
};

// ─── Beklenmeyen gider payı ───────────────────────────────────────────────────
export const calculateContingencyCost = (input: ProfitAnalysisInput): number => {
  const base = calculateBaseConstructionCost(input);
  const extra = calculateExtraCosts(input);
  const rate = (input.contingencyRate ?? 0) / 100;
  return (base + extra) * rate;
};

// ─── Ek gelirler ─────────────────────────────────────────────────────────────
export const calculateAdditionalRevenue = (input: ProfitAnalysisInput): number => {
  if (!input.detailedMode) return 0;
  return (
    (input.shopRevenue ?? 0) +
    (input.parkingRevenue ?? 0) +
    (input.warehouseRevenue ?? 0) +
    (input.terraceBonus ?? 0)
  );
};

// ─── Tahmini satış geliri ─────────────────────────────────────────────────────
export const calculateEstimatedRevenue = (input: ProfitAnalysisInput): number => {
  return input.contractorSellableArea * input.salePricePerM2;
};

// ─── Brüt kâr/zarar ──────────────────────────────────────────────────────────
export const calculateGrossProfit = (input: ProfitAnalysisInput): number => {
  const base = calculateBaseConstructionCost(input);
  const extra = calculateExtraCosts(input);
  const contingency = calculateContingencyCost(input);
  const totalCost = base + extra + contingency;
  const revenue = calculateEstimatedRevenue(input);
  const additionalRevenue = calculateAdditionalRevenue(input);
  return revenue + additionalRevenue - totalCost;
};

// ─── Kâr marjı ───────────────────────────────────────────────────────────────
export const calculateProfitMargin = (grossProfit: number, totalRevenue: number): number => {
  if (totalRevenue === 0) return 0;
  return (grossProfit / totalRevenue) * 100;
};

// ─── Maliyet üzerinden getiri ────────────────────────────────────────────────
export const calculateReturnOnCost = (grossProfit: number, totalCost: number): number => {
  if (totalCost === 0) return 0;
  return (grossProfit / totalCost) * 100;
};

// ─── Başabaş satış fiyatı ─────────────────────────────────────────────────────
export const calculateBreakEvenSalePrice = (input: ProfitAnalysisInput): number => {
  if (input.contractorSellableArea === 0) return 0;
  const base = calculateBaseConstructionCost(input);
  const extra = calculateExtraCosts(input);
  const contingency = calculateContingencyCost(input);
  const totalCost = base + extra + contingency;
  const additionalRevenue = calculateAdditionalRevenue(input);
  return (totalCost - additionalRevenue) / input.contractorSellableArea;
};

// ─── Hedef satış fiyatı ───────────────────────────────────────────────────────
export const calculateTargetSalePrice = (input: ProfitAnalysisInput): number => {
  if (input.contractorSellableArea === 0) return 0;
  const base = calculateBaseConstructionCost(input);
  const extra = calculateExtraCosts(input);
  const contingency = calculateContingencyCost(input);
  const totalCost = base + extra + contingency;
  const additionalRevenue = calculateAdditionalRevenue(input);
  const targetRate = (input.targetProfitRate ?? 20) / 100;
  return ((totalCost - additionalRevenue) * (1 + targetRate)) / input.contractorSellableArea;
};

// ─── Risk seviyesi ────────────────────────────────────────────────────────────
export const calculateRiskLevel = (profitMargin: number): RiskLevel => {
  if (profitMargin >= 20) return 'low';
  if (profitMargin >= 10) return 'medium';
  return 'high';
};

// ─── Müteahhit payı uyarısı ───────────────────────────────────────────────────
export const checkContractorRatioWarning = (input: ProfitAnalysisInput): boolean => {
  if (input.totalShareableArea === 0) return false;
  const ratio = (input.contractorSellableArea / input.totalShareableArea) * 100;
  return ratio < 35;
};

// ─── Hizmet Bedeli / Komisyon ───────────────────────────────────────────────────
export const calculateNetProfitAfterServiceFee = (grossProfit: number, serviceFeeAmount: number): number => {
  return grossProfit - serviceFeeAmount;
};

export const calculateNetProfitMarginAfterServiceFee = (netProfit: number, totalRevenue: number): number => {
  if (totalRevenue === 0) return 0;
  return (netProfit / totalRevenue) * 100;
};

// ─── Tam hesaplama ────────────────────────────────────────────────────────────
export const calculateProfitAnalysis = (input: ProfitAnalysisInput): ProfitAnalysisResult => {
  const baseConstructionCost = calculateBaseConstructionCost(input);
  const extraCosts = calculateExtraCosts(input);
  const contingencyCost = calculateContingencyCost(input);
  const totalCost = baseConstructionCost + extraCosts + contingencyCost;

  const estimatedRevenue = calculateEstimatedRevenue(input);
  const additionalRevenue = calculateAdditionalRevenue(input);
  const totalRevenue = estimatedRevenue + additionalRevenue;

  const grossProfit = totalRevenue - totalCost;
  const profitMargin = calculateProfitMargin(grossProfit, totalRevenue);
  const returnOnCost = calculateReturnOnCost(grossProfit, totalCost);

  const breakEvenSalePricePerM2 = calculateBreakEvenSalePrice(input);
  const targetSalePricePerM2 = calculateTargetSalePrice(input);

  const riskLevel = calculateRiskLevel(profitMargin);
  const contractorRatioWarning = checkContractorRatioWarning(input);

  // Hizmet Bedeli & Net Kâr Hesapları
  const serviceFeeAmount = input.serviceFeeAmount ?? 0;
  const netProfitAfterServiceFee = calculateNetProfitAfterServiceFee(grossProfit, serviceFeeAmount);
  const netProfitMarginAfterServiceFee = calculateNetProfitMarginAfterServiceFee(netProfitAfterServiceFee, totalRevenue);

  let serviceFeeRateCalculated = 0;
  let serviceFeeStatus: 'below_range' | 'in_range' | 'above_range' | 'not_applicable' = 'not_applicable';
  let serviceFeeWarning = '';

  if (grossProfit <= 0) {
    serviceFeeStatus = 'not_applicable';
    serviceFeeWarning = 'Hizmet bedeli oranı hesaplanamadı çünkü projede pozitif kâr oluşmamış.';
  } else if (serviceFeeAmount <= 0) {
    serviceFeeStatus = 'not_applicable';
    serviceFeeWarning = '';
  } else {
    serviceFeeRateCalculated = (serviceFeeAmount / grossProfit) * 100;
    if (serviceFeeRateCalculated < 2) {
      serviceFeeStatus = 'below_range';
      serviceFeeWarning = `Düşük hizmet bedeli: Girilen tutar net kârın ${formatPercent(serviceFeeRateCalculated)} seviyesinde. Önerilen aralık %2 - %4.`;
    } else if (serviceFeeRateCalculated > 4) {
      serviceFeeStatus = 'above_range';
      serviceFeeWarning = `Yüksek hizmet bedeli: Girilen tutar net kârın ${formatPercent(serviceFeeRateCalculated)} seviyesinde. Önerilen aralık %2 - %4.`;
    } else {
      serviceFeeStatus = 'in_range';
      serviceFeeWarning = `Hizmet bedeli önerilen aralıkta. Net kârın ${formatPercent(serviceFeeRateCalculated)} seviyesinde.`;
    }
  }

  return {
    baseConstructionCost,
    extraCosts,
    contingencyCost,
    totalCost,
    estimatedRevenue,
    additionalRevenue,
    totalRevenue,
    grossProfit,
    profitMargin,
    returnOnCost,
    breakEvenSalePricePerM2,
    targetSalePricePerM2,
    riskLevel,
    contractorRatioWarning,
    serviceFeeAmount,
    serviceFeeRateCalculated,
    netProfitAfterServiceFee,
    netProfitMarginAfterServiceFee,
    serviceFeeStatus,
    serviceFeeWarning,
  };
};

// ─── Senaryo hesaplama ────────────────────────────────────────────────────────
export const calculateScenarios = (input: ProfitAnalysisInput): ScenarioResult[] => {
  const scenarios: Array<{
    label: string;
    description: string;
    saleMult: number;
    costMult: number;
  }> = [
    {
      label: 'Kötümser',
      description: 'Satış fiyatı %10 düşük · Maliyet %10 yüksek',
      saleMult: 0.90,
      costMult: 1.10,
    },
    {
      label: 'Normal',
      description: 'Kullanıcının girdiği değerler',
      saleMult: 1.00,
      costMult: 1.00,
    },
    {
      label: 'İyimser',
      description: 'Satış fiyatı %10 yüksek · Maliyet %5 düşük',
      saleMult: 1.10,
      costMult: 0.95,
    },
  ];

  return scenarios.map((s) => {
    const modifiedInput: ProfitAnalysisInput = {
      ...input,
      salePricePerM2: input.salePricePerM2 * s.saleMult,
      constructionCostPerM2: input.constructionCostPerM2 * s.costMult,
    };

    const base = calculateBaseConstructionCost(modifiedInput);
    const extra = calculateExtraCosts(modifiedInput);
    const contingency = calculateContingencyCost(modifiedInput);
    const totalCost = base + extra + contingency;

    const estRevenue = calculateEstimatedRevenue(modifiedInput);
    const addRevenue = calculateAdditionalRevenue(modifiedInput);
    const totalRevenue = estRevenue + addRevenue;

    const grossProfit = totalRevenue - totalCost;
    const profitMargin = calculateProfitMargin(grossProfit, totalRevenue);
    const returnOnCost = calculateReturnOnCost(grossProfit, totalCost);
    const riskLevel = calculateRiskLevel(profitMargin);

    const serviceFeeAmount = input.serviceFeeAmount ?? 0;
    const serviceFeeRateCalculated = grossProfit > 0 ? (serviceFeeAmount / grossProfit) * 100 : 0;
    const netProfitAfterServiceFee = calculateNetProfitAfterServiceFee(grossProfit, serviceFeeAmount);
    const netProfitMarginAfterServiceFee = calculateNetProfitMarginAfterServiceFee(netProfitAfterServiceFee, totalRevenue);

    return {
      label: s.label,
      description: s.description,
      totalCost,
      totalRevenue,
      grossProfit,
      profitMargin,
      returnOnCost,
      salePricePerM2: modifiedInput.salePricePerM2,
      constructionCostPerM2: modifiedInput.constructionCostPerM2,
      riskLevel,
      serviceFeeAmount,
      serviceFeeRateCalculated,
      netProfitAfterServiceFee,
      netProfitMarginAfterServiceFee,
    };
  });
};
