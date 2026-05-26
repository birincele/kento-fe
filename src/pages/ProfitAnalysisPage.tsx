import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ArrowLeft,
  Calculator,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Printer,
  BarChart3,
  Building2,
  Layers,
  DollarSign,
  Target,
  Shield,
  Zap,
  Award,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { ProfitAnalysisInput } from '../types/profitAnalysis';
import {
  calculateProfitAnalysis,
  calculateScenarios,
  formatCurrency,
  formatM2,
  formatPercent,
} from '../utils/profitAnalysis';
import { useOfferDesignerStore } from '../store/offerDesignerStore';
import { calculateOwnerSummaries, calculateTotalConstructionArea } from '../utils/calculations';
import { PdfProfitReport } from '../components/profit/PdfProfitReport';

interface ProfitAnalysisPageProps {
  onNavigate: (page: 'home' | 'designer' | 'profit') => void;
}

// ─── Boş başlangıç değeri ─────────────────────────────────────────────────────
const EMPTY_INPUT: ProfitAnalysisInput = {
  projectName: '',
  totalConstructionArea: 0,
  commonArea: 0,
  contractorSellableArea: 0,
  totalShareableArea: 0,
  constructionCostPerM2: 0,
  salePricePerM2: 0,
  contingencyRate: 0,
  targetProfitRate: 20,
  serviceProviderName: '',
  serviceFeeAmount: 0,
  detailedMode: false,
  detailedCostMode: false,
};

// ─── Yardımcı sub-bileşenler ──────────────────────────────────────────────────

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }> = ({
  title, icon, children, className = ''
}) => (
  <div className={`bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-5 ${className}`}>
    <div className="flex items-center gap-2 mb-4">
      <div className="p-1.5 bg-brand-sand-100 rounded-xl text-brand-navy-800">{icon}</div>
      <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-wider">{title}</h3>
    </div>
    {children}
  </div>
);

const InputRow: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  hint?: string;
  placeholder?: string;
}> = ({ label, value, onChange, prefix = '', suffix = '', step = 1, min = 0, max, hint, placeholder = '0' }) => (
  <div className="mb-3">
    <label className="block text-[10px] font-bold text-brand-navy-600 uppercase tracking-wider mb-1">
      {label}
    </label>
    <div className="flex items-center gap-1.5">
      {prefix && <span className="text-xs font-semibold text-brand-navy-500">{prefix}</span>}
      <input
        type="number"
        value={value || ''}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="flex-1 text-xs font-bold text-brand-navy-950 border border-brand-sand-200 rounded-xl px-3 py-2 bg-brand-sand-50/80 focus:outline-none focus:ring-2 focus:ring-brand-navy-200 focus:border-brand-navy-400 transition-all"
        placeholder={placeholder}
      />
      {suffix && <span className="text-xs font-semibold text-brand-navy-500 shrink-0">{suffix}</span>}
    </div>
    {hint && <p className="text-[9px] text-brand-navy-400 mt-0.5 leading-tight">{hint}</p>}
  </div>
);

const KpiCard: React.FC<{
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  variant?: 'default' | 'positive' | 'negative' | 'neutral' | 'gold';
}> = ({ label, value, sub, icon, variant = 'default' }) => {
  const variantClasses = {
    default: 'bg-white border-brand-sand-200',
    positive: 'bg-emerald-50 border-emerald-200',
    negative: 'bg-red-50 border-red-200',
    neutral: 'bg-amber-50 border-amber-200',
    gold: 'bg-brand-gold-50 border-brand-gold-200',
  };
  const iconClasses = {
    default: 'text-brand-navy-600',
    positive: 'text-emerald-600',
    negative: 'text-red-500',
    neutral: 'text-amber-600',
    gold: 'text-brand-gold-600',
  };
  const valueClasses = {
    default: 'text-brand-navy-950',
    positive: 'text-emerald-700',
    negative: 'text-red-600',
    neutral: 'text-amber-700',
    gold: 'text-brand-gold-700',
  };

  return (
    <div className={`rounded-2xl border p-4 flex flex-col justify-between min-h-[110px] transition-all duration-200 hover:shadow-premium-hover ${variantClasses[variant]}`}>
      <div className={`${iconClasses[variant]} mb-2`}>{icon}</div>
      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest text-brand-navy-400 mb-1">{label}</p>
        <p className={`text-lg font-extrabold font-display leading-none ${valueClasses[variant]}`}>{value}</p>
        {sub && <p className="text-[10px] font-medium text-brand-navy-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
};

const RiskBadge: React.FC<{ level: 'low' | 'medium' | 'high' }> = ({ level }) => {
  const map = {
    low: { label: 'Düşük Risk', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    medium: { label: 'Orta Risk', cls: 'bg-amber-100 text-amber-700 border-amber-200' },
    high: { label: 'Yüksek Risk', cls: 'bg-red-100 text-red-600 border-red-200' },
  };
  const { label, cls } = map[level];
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${cls}`}>
      <Shield className="w-3 h-3" />
      {label}
    </span>
  );
};

const ProfitMarginGauge: React.FC<{ margin: number }> = ({ margin }) => {
  const clampedMargin = Math.max(-30, Math.min(60, margin));
  // Map -30..60 range to 0..100%
  const pct = ((clampedMargin + 30) / 90) * 100;
  const color = margin >= 20 ? '#10b981' : margin >= 10 ? '#f59e0b' : margin >= 0 ? '#ef4444' : '#dc2626';

  return (
    <div className="mt-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-[10px] font-bold text-brand-navy-500 uppercase tracking-wider">Kâr Marjı</span>
        <span className="text-sm font-extrabold" style={{ color }}>{formatPercent(margin)}</span>
      </div>
      <div className="w-full h-3 bg-brand-sand-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${Math.max(1, pct)}%`, backgroundColor: color }}
        />
      </div>
      <div className="flex justify-between text-[8px] font-semibold text-brand-navy-400 mt-1">
        <span>Zarar</span>
        <span>Başabaş</span>
        <span>Yüksek Kâr</span>
      </div>
    </div>
  );
};

const ScenarioCard: React.FC<{
  scenario: ReturnType<typeof calculateScenarios>[0];
  isNormal?: boolean;
}> = ({ scenario, isNormal }) => {
  const isProfit = scenario.grossProfit >= 0;
  const color = isProfit ? 'text-emerald-600' : 'text-red-500';
  const bg = isNormal ? 'bg-brand-navy-950' : isProfit ? 'bg-emerald-50' : 'bg-red-50';
  const border = isNormal ? 'border-brand-navy-800' : isProfit ? 'border-emerald-200' : 'border-red-200';

  return (
    <div className={`rounded-2xl border p-4 flex flex-col gap-2 ${bg} ${border}`}>
      <div className="flex items-center justify-between">
        <span className={`text-[11px] font-extrabold uppercase tracking-wider ${isNormal ? 'text-white' : 'text-brand-navy-800'}`}>
          {scenario.label}
        </span>
        <RiskBadge level={scenario.riskLevel} />
      </div>
      <p className={`text-[9px] font-medium ${isNormal ? 'text-brand-navy-300' : 'text-brand-navy-500'}`}>
        {scenario.description}
      </p>
      <div className="space-y-1.5 mt-1">
        {[
          { label: 'Toplam Maliyet', val: formatCurrency(scenario.totalCost) },
          { label: 'Tahmini Gelir', val: formatCurrency(scenario.totalRevenue) },
          { label: 'Brüt Kâr/Zarar', val: `${scenario.grossProfit >= 0 ? '+' : ''}${formatCurrency(scenario.grossProfit)}` },
          { label: 'Hizmet Bedeli', val: formatCurrency(scenario.serviceFeeAmount) },
          { label: 'Net Kâr Marjı', val: formatPercent(scenario.netProfitMarginAfterServiceFee) },
        ].map(({ label, val }) => (
          <div key={label} className="flex justify-between items-center">
            <span className={`text-[10px] font-medium ${isNormal ? 'text-brand-navy-300' : 'text-brand-navy-500'}`}>{label}</span>
            <span className={`text-[11px] font-bold ${isNormal ? 'text-white' : 'text-brand-navy-800'}`}>{val}</span>
          </div>
        ))}
        <div className="flex justify-between items-center pt-1.5 border-t border-brand-sand-200/30">
          <span className={`text-[10px] font-bold ${isNormal ? 'text-brand-navy-200' : 'text-brand-navy-600'}`}>Net Kâr/Zarar</span>
          <span className={`text-sm font-extrabold ${isNormal ? (scenario.netProfitAfterServiceFee >= 0 ? 'text-emerald-400' : 'text-red-400') : (scenario.netProfitAfterServiceFee >= 0 ? 'text-emerald-600' : 'text-red-500')}`}>
            {scenario.netProfitAfterServiceFee >= 0 ? '+' : ''}{formatCurrency(scenario.netProfitAfterServiceFee)}
          </span>
        </div>
      </div>
    </div>
  );
};

const ServiceFeeGauge: React.FC<{
  rate: number;
  grossProfit: number;
  serviceFeeAmount: number;
}> = ({ rate, grossProfit, serviceFeeAmount }) => {
  if (grossProfit <= 0 || serviceFeeAmount <= 0) return null;

  // Max value shown on the visual gauge
  const maxGaugeVal = 6;
  const pct = Math.min(100, Math.max(0, (rate / maxGaugeVal) * 100));

  let pointerColor = '#6b7280'; // gray
  let textColor = 'text-brand-navy-950';
  let statusText = '';
  let borderClass = 'border-brand-sand-200';
  let bgClass = 'bg-brand-sand-50/50';

  if (rate < 2) {
    pointerColor = '#f59e0b'; // amber
    textColor = 'text-amber-600';
    statusText = 'Düşük Bedel (%2 Altı)';
    borderClass = 'border-amber-200';
    bgClass = 'bg-amber-50/30';
  } else if (rate > 4) {
    pointerColor = '#ef4444'; // red
    textColor = 'text-red-500';
    statusText = 'Yüksek Bedel (%4 Üstü)';
    borderClass = 'border-red-200';
    bgClass = 'bg-red-50/30';
  } else {
    pointerColor = '#10b981'; // emerald
    textColor = 'text-emerald-600';
    statusText = 'Önerilen Aralık (%2 - %4)';
    borderClass = 'border-emerald-200';
    bgClass = 'bg-emerald-50/30';
  }

  return (
    <div className={`mt-4 p-3 border rounded-xl transition-all duration-300 ${borderClass} ${bgClass}`}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-bold text-brand-navy-500 uppercase tracking-wider">Hizmet Bedeli Oranı</span>
        <span className={`text-xs font-extrabold ${textColor}`}>{formatPercent(rate)}</span>
      </div>

      {/* Visual Scale representation */}
      <div className="relative pt-4 pb-2">
        {/* The multi-colored track */}
        <div className="h-2.5 w-full rounded-full flex overflow-hidden bg-brand-sand-200 shadow-inner">
          {/* 0% - 2% segment */}
          <div className="h-full w-1/3 bg-amber-200/50 border-r border-white/50" title="Düşük (%0 - %2)" />
          {/* 2% - 4% segment (Recommended) */}
          <div className="h-full w-1/3 bg-emerald-400/70 border-r border-white/50" title="Önerilen (%2 - %4)" />
          {/* 4% - 6% segment */}
          <div className="h-full w-1/3 bg-red-300/50" title="Yüksek (%4+)" />
        </div>

        {/* Floating Pointer / Marker */}
        <div
          className="absolute top-1.5 -ml-1.5 transition-all duration-500 ease-out flex flex-col items-center"
          style={{ left: `${pct}%` }}
        >
          {/* Arrow pointer */}
          <div
            className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[6px] border-l-transparent border-r-transparent"
            style={{ borderBottomColor: pointerColor }}
          />
          {/* Marker pin point */}
          <div
            className="w-3 h-3 rounded-full border-2 border-white shadow-md -mt-0.5"
            style={{ backgroundColor: pointerColor }}
          />
        </div>
      </div>

      {/* Labels & Scale numbers */}
      <div className="flex justify-between text-[8px] font-bold text-brand-navy-400 px-0.5">
        <span>%0</span>
        <span className="text-brand-navy-500 font-extrabold">%2 (Min)</span>
        <span className="text-brand-navy-500 font-extrabold">%4 (Max)</span>
        <span>%6+</span>
      </div>

      {/* Status badge/description */}
      <div className="mt-2.5 flex items-center justify-between text-[9px] font-semibold text-brand-navy-500 border-t border-brand-sand-200/40 pt-2">
        <span>Durum:</span>
        <span className={`font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md ${
          rate < 2 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
          rate > 4 ? 'bg-red-50 text-red-600 border border-red-200' :
          'bg-emerald-50 text-emerald-700 border border-emerald-200'
        }`}>
          {statusText}
        </span>
      </div>
    </div>
  );
};


// ─── Ana sayfa ────────────────────────────────────────────────────────────────
export const ProfitAnalysisPage: React.FC<ProfitAnalysisPageProps> = ({ onNavigate }) => {
  const { project } = useOfferDesignerStore();

  // Teklif modülünden değerleri çek
  const projectData = useMemo(() => {
    if (!project) return null;
    const owners = project.owners;
    const floors = project.floors;
    const summaries = calculateOwnerSummaries(owners, floors);
    const totalArea = calculateTotalConstructionArea(floors);
    const contractorArea = summaries
      .filter((s) => s.type === 'contractor')
      .reduce((sum, s) => sum + s.totalGrossM2, 0);
    const commonArea = summaries
      .filter((s) => s.type === 'common')
      .reduce((sum, s) => sum + s.totalGrossM2, 0);
    const shareableArea = summaries
      .filter((s) => s.type !== 'common')
      .reduce((sum, s) => sum + s.totalGrossM2, 0);
    return {
      projectName: project.name,
      totalConstructionArea: totalArea,
      commonArea,
      contractorSellableArea: contractorArea,
      totalShareableArea: shareableArea,
    };
  }, [project]);

  // Girdi state — her zaman boş başlar; teklif modülü varsa banner üzerinden uygulanır
  const [input, setInput] = useState<ProfitAnalysisInput>(EMPTY_INPUT);

  const [showDetailedCosts, setShowDetailedCosts] = useState(false);
  const [showDetailedRevenue, setShowDetailedRevenue] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [overrideFromProject, setOverrideFromProject] = useState(!!projectData);
  const [showPdfReport, setShowPdfReport] = useState(false);

  useEffect(() => {
    const handleAfterPrint = () => {
      setShowPdfReport(false);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  // Hesapla
  const result = useMemo(() => calculateProfitAnalysis(input), [input]);
  const scenarios = useMemo(() => calculateScenarios(input), [input]);

  const setField = useCallback(<K extends keyof ProfitAnalysisInput>(key: K, val: ProfitAnalysisInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  }, []);

  const applyProjectData = () => {
    if (!projectData) return;
    setInput((prev) => ({
      ...prev,
      projectName: projectData.projectName,
      totalConstructionArea: projectData.totalConstructionArea,
      commonArea: projectData.commonArea,
      contractorSellableArea: projectData.contractorSellableArea,
      totalShareableArea: projectData.totalShareableArea,
    }));
    setOverrideFromProject(true);
  };

  const isProfit = result.grossProfit >= 0;
  const profitVariant = isProfit ? 'positive' : 'negative';
  const profitSign = isProfit ? '+' : '';

  // ─── Print view ─────────────────────────────────────────────────────────────
  if (showReport) {
    return (
      <div className="min-h-screen bg-brand-sand-50/30 p-4 sm:p-8 font-sans no-print-bg">
        <div className="max-w-4xl mx-auto bg-white border border-brand-sand-200 rounded-3xl shadow-premium p-6 sm:p-10 relative">
          
          {/* Rapor başlığı */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-brand-sand-200 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-brand-navy-950 rounded-xl flex items-center justify-center shadow-md">
                  <span className="text-white font-extrabold text-base">K</span>
                </div>
                <div>
                  <span className="font-extrabold font-display tracking-widest text-brand-navy-950 uppercase text-sm block">Kentiva</span>
                  <span className="text-[8px] text-brand-navy-400 uppercase font-bold tracking-widest">Gayrimenkul Geliştirme Teknolojileri</span>
                </div>
              </div>
              <h1 className="text-2xl font-extrabold font-display text-brand-navy-950 tracking-tight">Kâr/Zarar Analiz Raporu</h1>
              <p className="text-xs text-brand-navy-500 mt-1">Rapor Tarihi: {new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div className="print:hidden flex items-center gap-2">
              <button
                onClick={() => { setShowReport(false); }}
                className="flex items-center gap-2 bg-brand-sand-100 hover:bg-brand-sand-200 text-brand-navy-950 text-xs font-bold px-4 py-2.5 rounded-xl transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                Geri Dön
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 bg-emerald-650 hover:bg-emerald-600 text-white text-xs font-bold px-4.5 py-2.5 rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                <Printer className="w-4 h-4" />
                Yazdır / PDF Kaydet
              </button>
            </div>
          </div>

          {/* Proje Künyesi */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-brand-sand-50/60 border border-brand-sand-200/80 rounded-2xl p-4.5 mb-6">
            <div>
              <span className="text-[9px] font-bold text-brand-navy-400 uppercase block tracking-wider mb-0.5">Proje Adı</span>
              <span className="text-xs font-bold text-brand-navy-950">{project?.name || input.projectName || 'Belirtilmemiş'}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-brand-navy-400 uppercase block tracking-wider mb-0.5">İl / İlçe</span>
              <span className="text-xs font-bold text-brand-navy-950">
                {project?.city || project?.district ? `${project.city || ''} / ${project.district || ''}` : 'Belirtilmemiş'}
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-brand-navy-400 uppercase block tracking-wider mb-0.5">Ada / Parsel</span>
              <span className="text-xs font-bold text-brand-navy-950">
                {project?.blockNo || project?.parcelNo ? `Ada: ${project.blockNo || '-'} / Parsel: ${project.parcelNo || '-'}` : 'Belirtilmemiş'}
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-brand-navy-400 uppercase block tracking-wider mb-0.5">Hizmet Veren</span>
              <span className="text-xs font-bold text-brand-navy-950">{input.serviceProviderName || 'Belirtilmemiş'}</span>
            </div>
          </div>

          {/* Finansal Performans Başlığı & Kâr Kartı */}
          <div className={`rounded-2xl border-2 p-5 mb-6 ${result.netProfitAfterServiceFee >= 0 ? 'bg-emerald-50/50 border-emerald-200' : 'bg-red-50/50 border-red-200'}`}>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-brand-navy-400 mb-1">Net Kâr / Zarar (Hizmet Bedeli Sonrası)</p>
                <p className={`text-3xl font-extrabold font-display leading-none ${result.netProfitAfterServiceFee >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {result.netProfitAfterServiceFee >= 0 ? '+' : ''}{formatCurrency(result.netProfitAfterServiceFee)}
                </p>
                <div className="flex items-center gap-4 text-[10px] text-brand-navy-500 mt-2">
                  <span>Brüt Kâr: <strong className="text-brand-navy-950">{formatCurrency(result.grossProfit)}</strong></span>
                  {result.serviceFeeAmount > 0 && (
                    <span>Hizmet Bedeli: <strong className="text-brand-navy-950">{formatCurrency(result.serviceFeeAmount)} ({formatPercent(result.serviceFeeRateCalculated)})</strong></span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <RiskBadge level={result.riskLevel} />
                <span className="text-[10px] font-semibold text-brand-navy-500">
                  Maliyet Getirisi: <strong className="text-brand-navy-900">{formatPercent(result.returnOnCost)}</strong>
                </span>
              </div>
            </div>
            <ProfitMarginGauge margin={result.netProfitMarginAfterServiceFee} />
          </div>

          {/* Alansal ve Finansal Temel Değerler */}
          <h2 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-widest mb-3">Finansal ve Alansal Özet</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Toplam İnşaat Alanı', val: formatM2(input.totalConstructionArea), desc: `Ortak alan: ${formatM2(input.commonArea)}` },
              { label: 'Müt. Satılabilir Alan', val: formatM2(input.contractorSellableArea), desc: `Paylaşılabilir: ${formatM2(input.totalShareableArea)}` },
              { label: 'Toplam Maliyet', val: formatCurrency(result.totalCost), desc: `${formatCurrency(input.constructionCostPerM2)} / m²` },
              { label: 'Tahmini Satış Geliri', val: formatCurrency(result.totalRevenue), desc: `${formatCurrency(input.salePricePerM2)} / m²` },
            ].map(({ label, val, desc }) => (
              <div key={label} className="bg-brand-sand-50 border border-brand-sand-200/50 rounded-xl p-3.5">
                <p className="text-[9px] font-bold uppercase tracking-wider text-brand-navy-400 mb-1">{label}</p>
                <p className="text-sm font-extrabold text-brand-navy-950">{val}</p>
                <p className="text-[9px] text-brand-navy-450 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>

          {/* Gelir ve Gider Kalemleri Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Gelir Kalemleri */}
            <div className="border border-brand-sand-200 rounded-2xl p-4 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.01)]">
              <h3 className="text-xs font-bold text-brand-navy-950 uppercase tracking-wider mb-3 pb-1.5 border-b border-brand-sand-100">Gelir Kalemleri Detayı</h3>
              <table className="w-full text-xs">
                <tbody>
                  <tr className="border-b border-brand-sand-50">
                    <td className="py-2 text-brand-navy-600">Müteahhit Satış Geliri</td>
                    <td className="py-2 text-right font-bold text-brand-navy-950">{formatCurrency(result.estimatedRevenue)}</td>
                  </tr>
                  {input.shopRevenue ? (
                    <tr className="border-b border-brand-sand-50">
                      <td className="py-2 text-brand-navy-600">Dükkan Satış Geliri</td>
                      <td className="py-2 text-right font-bold text-brand-navy-950">{formatCurrency(input.shopRevenue)}</td>
                    </tr>
                  ) : null}
                  {input.parkingRevenue ? (
                    <tr className="border-b border-brand-sand-50">
                      <td className="py-2 text-brand-navy-600">Otopark Satış Geliri</td>
                      <td className="py-2 text-right font-bold text-brand-navy-950">{formatCurrency(input.parkingRevenue)}</td>
                    </tr>
                  ) : null}
                  {input.warehouseRevenue ? (
                    <tr className="border-b border-brand-sand-50">
                      <td className="py-2 text-brand-navy-600">Depo Satış Geliri</td>
                      <td className="py-2 text-right font-bold text-brand-navy-950">{formatCurrency(input.warehouseRevenue)}</td>
                    </tr>
                  ) : null}
                  {input.terraceBonus ? (
                    <tr className="border-b border-brand-sand-50">
                      <td className="py-2 text-brand-navy-600">Teras / Çatı Katı Değeri</td>
                      <td className="py-2 text-right font-bold text-brand-navy-950">{formatCurrency(input.terraceBonus)}</td>
                    </tr>
                  ) : null}
                  <tr className="font-extrabold text-emerald-700 bg-emerald-50/40">
                    <td className="py-2 px-2 rounded-l-xl">Toplam Gelir</td>
                    <td className="py-2 px-2 text-right rounded-r-xl">{formatCurrency(result.totalRevenue)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Gider Kalemleri */}
            <div className="border border-brand-sand-200 rounded-2xl p-4 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.01)]">
              <h3 className="text-xs font-bold text-brand-navy-950 uppercase tracking-wider mb-3 pb-1.5 border-b border-brand-sand-100">Gider Kalemleri Detayı</h3>
              <div className="max-h-[240px] overflow-y-auto pr-1">
                <table className="w-full text-xs">
                  <tbody>
                    <tr className="border-b border-brand-sand-50">
                      <td className="py-1.5 text-brand-navy-600 font-semibold">Temel İnşaat Maliyeti</td>
                      <td className="py-1.5 text-right font-bold text-brand-navy-950">{formatCurrency(result.baseConstructionCost)}</td>
                    </tr>
                    {input.detailedCostMode && (
                      <>
                        {input.excavationCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Hafriyat Gideri</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.excavationCost)}</td>
                          </tr>
                        ) : null}
                        {input.roughConstructionCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Kaba İnşaat Gideri</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.roughConstructionCost)}</td>
                          </tr>
                        ) : null}
                        {input.fineWorksCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· İnce İşler Gideri</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.fineWorksCost)}</td>
                          </tr>
                        ) : null}
                        {input.mechanicalElectricalCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Mekanik / Elektrik</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.mechanicalElectricalCost)}</td>
                          </tr>
                        ) : null}
                        {input.projectAndPermitCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Mimari / Statik / Proje</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.projectAndPermitCost)}</td>
                          </tr>
                        ) : null}
                        {input.officialFeesCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Yapı Denetim / Harç</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.officialFeesCost)}</td>
                          </tr>
                        ) : null}
                        {input.siteGeneralCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Şantiye Genel Giderleri</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.siteGeneralCost)}</td>
                          </tr>
                        ) : null}
                        {input.financingCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Finansman Gideri</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.financingCost)}</td>
                          </tr>
                        ) : null}
                        {input.marketingCost ? (
                          <tr className="border-b border-brand-sand-50">
                            <td className="py-1 pl-2 text-brand-navy-450">· Pazarlama / Satış</td>
                            <td className="py-1 text-right text-brand-navy-800">{formatCurrency(input.marketingCost)}</td>
                          </tr>
                        ) : null}
                      </>
                    )}
                    {result.contingencyCost ? (
                      <tr className="border-b border-brand-sand-50">
                        <td className="py-1.5 text-brand-navy-600 font-semibold">Beklenmeyen Gider (%{input.contingencyRate})</td>
                        <td className="py-1.5 text-right font-bold text-brand-navy-950">{formatCurrency(result.contingencyCost)}</td>
                      </tr>
                    ) : null}
                    {result.serviceFeeAmount ? (
                      <tr className="border-b border-brand-sand-50">
                        <td className="py-1.5 text-brand-navy-600 font-semibold">Hizmet Bedeli Komisyonu ({formatPercent(result.serviceFeeRateCalculated)})</td>
                        <td className="py-1.5 text-right font-bold text-brand-navy-950">{formatCurrency(result.serviceFeeAmount)}</td>
                      </tr>
                    ) : null}
                    <tr className="font-extrabold text-red-600 bg-red-50/40">
                      <td className="py-2 px-2 rounded-l-xl">Toplam Gider</td>
                      <td className="py-2 px-2 text-right rounded-r-xl">{formatCurrency(result.totalCost)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Hizmet Bedeli Skalası */}
          {result.serviceFeeAmount > 0 && (
            <div className="mb-6">
              <h2 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-widest mb-3">Hizmet Bedeli Değerlendirmesi</h2>
              <div className="bg-white border border-brand-sand-200 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.01)]">
                <p className="text-xs text-brand-navy-600 leading-relaxed font-medium">
                  Hizmet bedeli, brüt kâr üzerinden hesaplanır. Önerilen aralık net kârın <strong>%2 - %4</strong> seviyesidir.
                </p>
                <ServiceFeeGauge
                  rate={result.serviceFeeRateCalculated}
                  grossProfit={result.grossProfit}
                  serviceFeeAmount={result.serviceFeeAmount}
                />
                {result.serviceFeeWarning && (
                  <p className="text-[10px] text-brand-navy-500 mt-2 font-medium bg-brand-sand-50 p-2.5 rounded-xl border border-brand-sand-100">
                    {result.serviceFeeWarning}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Senaryo karşılaştırması */}
          <h2 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-widest mb-3">Senaryo Karşılaştırması</h2>
          <div className="overflow-x-auto border border-brand-sand-200 rounded-2xl mb-6 shadow-[0_1px_3px_rgba(15,23,42,0.01)] bg-white">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-brand-navy-950 text-white text-[10px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-3 text-left">Senaryo</th>
                  <th className="py-3 px-3 text-right">Satış Fiyatı</th>
                  <th className="py-3 px-3 text-right">Maliyet</th>
                  <th className="py-3 px-3 text-right">Gelir</th>
                  <th className="py-3 px-3 text-right">Brüt Kâr</th>
                  <th className="py-3 px-3 text-right">Hizmet Bedeli</th>
                  <th className="py-3 px-3 text-right">Net Kâr</th>
                  <th className="py-3 px-3 text-right">Net Marj</th>
                  <th className="py-3 px-3 text-center">Risk</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s, i) => {
                  const isScProfit = s.grossProfit >= 0;
                  const isNetProfit = s.netProfitAfterServiceFee >= 0;
                  return (
                    <tr key={s.label} className={`border-b border-brand-sand-200/50 ${i === 1 ? 'bg-brand-sand-50/50 font-semibold' : ''}`}>
                      <td className="py-2.5 px-3 text-brand-navy-950 font-bold">{s.label}</td>
                      <td className="py-2.5 px-3 text-right text-brand-navy-600">{formatCurrency(s.salePricePerM2)}/m²</td>
                      <td className="py-2.5 px-3 text-right text-brand-navy-600">{formatCurrency(s.totalCost)}</td>
                      <td className="py-2.5 px-3 text-right text-brand-navy-600">{formatCurrency(s.totalRevenue)}</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${isScProfit ? 'text-emerald-700' : 'text-red-650'}`}>
                        {isScProfit ? '+' : ''}{formatCurrency(s.grossProfit)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-brand-navy-600">
                        {formatCurrency(s.serviceFeeAmount)}
                        <span className="text-[8px] text-brand-navy-400 block font-normal">{formatPercent(s.serviceFeeRateCalculated)}</span>
                      </td>
                      <td className={`py-2.5 px-3 text-right font-extrabold ${isNetProfit ? 'text-emerald-700' : 'text-red-650'}`}>
                        {isNetProfit ? '+' : ''}{formatCurrency(s.netProfitAfterServiceFee)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-brand-navy-950 font-bold">{formatPercent(s.netProfitMarginAfterServiceFee)}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider rounded-full border ${
                          s.riskLevel === 'low' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                          s.riskLevel === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                          'bg-red-50 text-red-600 border-red-200'
                        }`}>
                          {s.riskLevel === 'low' ? 'Düşük' : s.riskLevel === 'medium' ? 'Orta' : 'Yüksek'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Eşik değerler */}
          <h2 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-widest mb-3">Eşik Değerler & Hedefler</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-brand-sand-50 border border-brand-sand-200/50 rounded-2xl p-4">
              <p className="text-[9px] font-bold uppercase tracking-wider text-brand-navy-500 mb-1">Başabaş Satış Fiyatı</p>
              <p className="text-lg font-extrabold text-brand-navy-950">{formatCurrency(result.breakEvenSalePricePerM2)} / m²</p>
              <p className="text-[9px] text-brand-navy-400 mt-1 leading-tight">
                Mevcut fiyata göre fark: {formatCurrency(input.salePricePerM2 - result.breakEvenSalePricePerM2)} / m²
              </p>
            </div>
            <div className="bg-brand-sand-50 border border-brand-sand-200/50 rounded-2xl p-4">
              <p className="text-[9px] font-bold uppercase tracking-wider text-brand-navy-500 mb-1">Hedef Satış Fiyatı (%{input.targetProfitRate ?? 20})</p>
              <p className="text-lg font-extrabold text-brand-navy-950">{formatCurrency(result.targetSalePricePerM2)} / m²</p>
              <p className="text-[9px] text-brand-navy-400 mt-1 leading-tight">
                Mevcut fiyata göre fark: {formatCurrency(input.salePricePerM2 - result.targetSalePricePerM2)} / m²
              </p>
            </div>
          </div>

          {/* Risk Açıklaması */}
          <div className="mb-6 bg-brand-sand-50/50 border border-brand-sand-200/80 rounded-2xl p-4 text-[10px] text-brand-navy-600 leading-relaxed shadow-[0_1px_2px_rgba(15,23,42,0.01)]">
            <span className="font-bold text-brand-navy-950 uppercase block tracking-wider mb-2">Risk Seviyesi Değerlendirme Kriterleri</span>
            <div className="space-y-1.5">
              <div className="flex justify-between border-b border-brand-sand-200/50 pb-1">
                <span className="font-bold text-emerald-700">%20 ve Üzeri Kâr Marjı (Düşük Risk)</span>
                <span>Projenin finansal direnci yüksek, piyasa ve dalgalanma risklerine karşı korunaklıdır.</span>
              </div>
              <div className="flex justify-between border-b border-brand-sand-200/50 py-1">
                <span className="font-bold text-amber-600">%10 - %20 Arası Kâr Marjı (Orta Risk)</span>
                <span>Maliyet artışları veya fiyat düşüşlerine karşı duyarlıdır, yakından izlenmesi tavsiye edilir.</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="font-bold text-red-600">%10 Altı Kâr Marjı (Yüksek Risk)</span>
                <span>Maliyet artışı, faiz veya piyasa durgunluğu durumunda projenin zarara uğrama olasılığı son derece yüksektir.</span>
              </div>
            </div>
          </div>

          {/* Uyarı metni */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-800 leading-relaxed font-medium">
              <strong>Ön Fizibilite Uyarısı:</strong> Bu hesaplama yaklaşık ön fizibilite amacıyla hazırlanmıştır.
              Gerçek maliyetler; proje detayları, piyasa koşulları, resmi giderler, finansman şartları ve satış sürecine göre değişebilir.
            </p>
          </div>

          {/* Rapor Altbilgi */}
          <div className="mt-8 pt-4 border-t border-brand-sand-200 flex justify-between text-[9px] text-brand-navy-450 font-bold uppercase tracking-wider">
            <span>Kentiva Analiz Servisi</span>
            <span>Rapor No: KZR-{new Date().getFullYear()}-{Math.floor(1000 + Math.random() * 9000)}</span>
          </div>

        </div>
      </div>
    );
  }

  // ─── Ana ekran ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-brand-sand-50 relative flex flex-col overflow-hidden no-print">
      {/* Background grid decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(to_right,#1d2f47_1px,transparent_1px),linear-gradient(to_bottom,#1d2f47_1px,transparent_1px)] bg-[size:30px_30px]" />

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-brand-sand-200/50 px-6 py-3 flex justify-between items-center sticky top-0 z-40 shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('home')}
            className="p-2 text-brand-navy-450 hover:text-brand-navy-950 hover:bg-brand-sand-100/65 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
            title="Ana Sayfaya Dön"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
          </button>
          <div className="h-6 w-px bg-brand-sand-200 hidden sm:block" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm md:text-base font-bold font-display text-brand-navy-950 tracking-tight">
                {input.projectName || 'Kâr/Zarar Analizi'}
              </h1>
              <span className="text-[8px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                Aktif
              </span>
            </div>
            <p className="text-[10px] text-brand-navy-400 mt-0.5">Kentsel dönüşüm · Kat karşılığı inşaat · Ön fizibilite analizi</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-gold-700 bg-brand-gold-50 border border-brand-gold-200 px-3 py-1.5 rounded-full">
            <Award className="w-4 h-4" />
            Pro Sürüm
          </div>
          <button
            onClick={() => {
              setShowPdfReport(true);
              setTimeout(() => {
                window.print();
              }, 100);
            }}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-[0_2px_8px_rgba(16,185,129,0.15)] hover:shadow-[0_4px_12px_rgba(16,185,129,0.25)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            <Printer className="w-3.5 h-3.5" />
            PDF Rapor Al
          </button>
          <button
            onClick={() => setShowReport(true)}
            className="flex items-center gap-1.5 bg-brand-navy-950 hover:bg-brand-navy-800 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-[0_2px_8px_rgba(15,23,42,0.15)] hover:shadow-[0_4px_12px_rgba(15,23,42,0.25)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            <Printer className="w-3.5 h-3.5" />
            Analiz Raporu
          </button>
        </div>
      </header>

      {/* Proje bağlantısı banner */}
      {projectData && projectData.totalConstructionArea > 0 && (
        <div className="bg-brand-gold-50 border-b border-brand-gold-200 px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-brand-gold-800">
            <Zap className="w-4 h-4 text-brand-gold-600" />
            <span className="font-semibold">Teklif modülünden proje verisi mevcut:</span>
            <span className="font-bold text-brand-navy-950">{projectData.projectName}</span>
            <span className="text-brand-gold-600">·</span>
            <span>{formatM2(projectData.totalConstructionArea)} toplam alan</span>
          </div>
          <button
            onClick={applyProjectData}
            className="text-[10px] font-extrabold uppercase tracking-wider bg-brand-navy-950 text-white px-3 py-1.5 rounded-lg hover:bg-brand-navy-800 transition-colors shrink-0"
          >
            {overrideFromProject ? '✓ Proje Verisi Uygulandı' : 'Proje Verilerini Uygula'}
          </button>
        </div>
      )}

      {/* KPI Üst Kartlar */}
      <div className="w-full max-w-[1600px] mx-auto px-6 pt-6 pb-2 z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3 mb-6">
          <KpiCard
            label="Toplam İnşaat Alanı"
            value={formatM2(input.totalConstructionArea)}
            sub={`Ortak: ${formatM2(input.commonArea)}`}
            icon={<Building2 className="w-5 h-5" />}
          />
          <KpiCard
            label="Müteahhit Satılabilir"
            value={formatM2(input.contractorSellableArea)}
            sub={`Toplam: ${formatM2(input.totalShareableArea)}`}
            icon={<Layers className="w-5 h-5" />}
            variant="gold"
          />
          <KpiCard
            label="Toplam Maliyet"
            value={formatCurrency(result.totalCost)}
            sub={`${formatCurrency(input.constructionCostPerM2)} / m²`}
            icon={<DollarSign className="w-5 h-5" />}
          />
          <KpiCard
            label="Tahmini Satış Geliri"
            value={formatCurrency(result.totalRevenue)}
            sub={`${formatCurrency(input.salePricePerM2)} / m²`}
            icon={<TrendingUp className="w-5 h-5" />}
            variant="positive"
          />
          <KpiCard
            label="Brüt Kâr / Zarar"
            value={`${profitSign}${formatCurrency(result.grossProfit)}`}
            sub={`Maliyet getirisi: ${formatPercent(result.returnOnCost)}`}
            icon={isProfit ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            variant={profitVariant}
          />
          <KpiCard
            label="Hizmet Bedeli"
            value={formatCurrency(result.serviceFeeAmount)}
            sub={`Oran: ${formatPercent(result.serviceFeeRateCalculated)}`}
            icon={<Shield className="w-5 h-5" />}
            variant={
              result.serviceFeeStatus === 'above_range' ? 'negative' :
              result.serviceFeeStatus === 'below_range' ? 'neutral' :
              result.serviceFeeStatus === 'in_range' ? 'positive' :
              'default'
            }
          />
          <KpiCard
            label="Net Kâr / Zarar"
            value={`${result.netProfitAfterServiceFee >= 0 ? '+' : ''}${formatCurrency(result.netProfitAfterServiceFee)}`}
            sub={input.serviceProviderName ? `Firma: ${input.serviceProviderName}` : 'Hizmet Bedeli Düşülmüş'}
            icon={result.netProfitAfterServiceFee >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            variant={result.netProfitAfterServiceFee >= 0 ? 'positive' : 'negative'}
          />
          <KpiCard
            label="Net Kâr Marjı"
            value={formatPercent(result.netProfitMarginAfterServiceFee)}
            sub={`Risk: ${result.riskLevel === 'low' ? 'Düşük' : result.riskLevel === 'medium' ? 'Orta' : 'Yüksek'}`}
            icon={<BarChart3 className="w-5 h-5" />}
            variant={result.riskLevel === 'low' ? 'positive' : result.riskLevel === 'medium' ? 'neutral' : 'negative'}
          />
        </div>
      </div>

      {/* Ana 3 Kolonlu İçerik */}
      <main className="w-full max-w-[1600px] mx-auto px-6 pb-10 z-10 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_310px] gap-5 items-start">

          {/* ─── SOL PANEL: Girdi Parametreleri ─── */}
          <div className="space-y-4">
            <SectionCard title="Alan Bilgileri" icon={<Building2 className="w-4 h-4" />}>
              <InputRow
                label="Toplam İnşaat Alanı (m²)"
                value={input.totalConstructionArea}
                onChange={(v) => setField('totalConstructionArea', v)}
                suffix="m²"
                step={10}
                hint="Ortak alanlar dahil brüt toplam"
              />
              <InputRow
                label="Ortak / Teknik Alanlar (m²)"
                value={input.commonArea}
                onChange={(v) => setField('commonArea', v)}
                suffix="m²"
                step={10}
              />
              <InputRow
                label="Müteahhit Satılabilir Alanı (m²)"
                value={input.contractorSellableArea}
                onChange={(v) => setField('contractorSellableArea', v)}
                suffix="m²"
                step={10}
                hint="Müteahhite ait bağımsız bölüm brüt m² toplamı"
              />
              <InputRow
                label="Toplam Paylaşılabilir Alan (m²)"
                value={input.totalShareableArea}
                onChange={(v) => setField('totalShareableArea', v)}
                suffix="m²"
                step={10}
                hint="Ortak alan hariç tüm bağımsız bölümler"
              />
              {result.contractorRatioWarning && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[10px] text-amber-800">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                  <span>Müteahhit payı düşük olduğu için kâr marjı baskılanabilir.</span>
                </div>
              )}
            </SectionCard>

            <SectionCard title="Maliyet Parametreleri" icon={<DollarSign className="w-4 h-4" />}>
              <InputRow
                label="m² İnşaat Maliyeti (TL/m²)"
                value={input.constructionCostPerM2}
                onChange={(v) => setField('constructionCostPerM2', v)}
                prefix="₺"
                step={500}
                hint="Tüm inşaat alanına uygulanır"
              />
              <InputRow
                label="Beklenmeyen Gider Payı (%)"
                value={input.contingencyRate ?? 5}
                onChange={(v) => setField('contingencyRate', v)}
                suffix="%"
                step={1}
                max={30}
              />

              {/* Detaylı gider switch */}
              <button
                onClick={() => {
                  setShowDetailedCosts(!showDetailedCosts);
                  setField('detailedCostMode', !showDetailedCosts);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 bg-brand-sand-100/80 hover:bg-brand-sand-100 rounded-xl border border-brand-sand-200 transition-all duration-200 mt-2"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-navy-700">Detaylı Gider Kalemleri</span>
                {showDetailedCosts
                  ? <ToggleRight className="w-5 h-5 text-brand-navy-800" />
                  : <ToggleLeft className="w-5 h-5 text-brand-navy-400" />
                }
              </button>

              {showDetailedCosts && (
                <div className="mt-3 space-y-0 border-t border-brand-sand-200 pt-3 animate-fade-in">
                  {[
                    { key: 'excavationCost', label: 'Hafriyat Gideri' },
                    { key: 'roughConstructionCost', label: 'Kaba İnşaat Gideri' },
                    { key: 'fineWorksCost', label: 'İnce İşler Gideri' },
                    { key: 'mechanicalElectricalCost', label: 'Mekanik / Elektrik' },
                    { key: 'projectAndPermitCost', label: 'Mimari / Statik / Proje' },
                    { key: 'officialFeesCost', label: 'Yapı Denetim / Ruhsat / Harç' },
                    { key: 'siteGeneralCost', label: 'Şantiye Genel Giderleri' },
                    { key: 'financingCost', label: 'Finansman Gideri' },
                    { key: 'marketingCost', label: 'Pazarlama / Satış Giderleri' },
                  ].map(({ key, label }) => (
                    <InputRow
                      key={key}
                      label={label}
                      value={(input as any)[key] ?? 0}
                      onChange={(v) => setField(key as keyof ProfitAnalysisInput, v as any)}
                      prefix="₺"
                      step={10000}
                    />
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard title="Satış Parametreleri" icon={<TrendingUp className="w-4 h-4" />}>
              <InputRow
                label="Brüt m² Satış Fiyatı (TL/m²)"
                value={input.salePricePerM2}
                onChange={(v) => setField('salePricePerM2', v)}
                prefix="₺"
                step={1000}
              />
              <InputRow
                label="Hedef Kâr Marjı (%)"
                value={input.targetProfitRate ?? 20}
                onChange={(v) => setField('targetProfitRate', v)}
                suffix="%"
                step={1}
                max={80}
              />

              {/* Detaylı gelir switch */}
              <button
                onClick={() => {
                  setShowDetailedRevenue(!showDetailedRevenue);
                  setField('detailedMode', !showDetailedRevenue);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 bg-brand-sand-100/80 hover:bg-brand-sand-100 rounded-xl border border-brand-sand-200 transition-all duration-200 mt-2"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-navy-700">Ek Gelir Kalemleri</span>
                {showDetailedRevenue
                  ? <ToggleRight className="w-5 h-5 text-brand-navy-800" />
                  : <ToggleLeft className="w-5 h-5 text-brand-navy-400" />
                }
              </button>

              {showDetailedRevenue && (
                <div className="mt-3 space-y-0 border-t border-brand-sand-200 pt-3 animate-fade-in">
                  {[
                    { key: 'shopRevenue', label: 'Dükkan Satış Geliri' },
                    { key: 'parkingRevenue', label: 'Otopark Satış Geliri' },
                    { key: 'warehouseRevenue', label: 'Depo Satış Geliri' },
                    { key: 'terraceBonus', label: 'Teras / Çatı Piyesi Ek Değer' },
                  ].map(({ key, label }) => (
                    <InputRow
                      key={key}
                      label={label}
                      value={(input as any)[key] ?? 0}
                      onChange={(v) => setField(key as keyof ProfitAnalysisInput, v as any)}
                      prefix="₺"
                      step={10000}
                    />
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard title="Hizmet Bedeli / Komisyon" icon={<Shield className="w-4 h-4" />}>
              <div className="mb-3">
                <label className="block text-[10px] font-bold text-brand-navy-600 uppercase tracking-wider mb-1">
                  Hizmet Veren Kişi / Firma
                </label>
                <input
                  type="text"
                  value={input.serviceProviderName || ''}
                  onChange={(e) => setField('serviceProviderName', e.target.value)}
                  className="w-full text-xs font-bold text-brand-navy-950 border border-brand-sand-200 rounded-xl px-3 py-2 bg-brand-sand-50/80 focus:outline-none focus:ring-2 focus:ring-brand-navy-200 focus:border-brand-navy-400 transition-all"
                  placeholder="Ad Soyad veya Unvan"
                />
              </div>

              <InputRow
                label="Hizmet Bedeli Tutarı (TL)"
                value={input.serviceFeeAmount || 0}
                onChange={(v) => setField('serviceFeeAmount', v)}
                prefix="₺"
                step={50000}
                min={0}
                placeholder="Örn: 500.000"
                hint="Brüt kâr üzerinden otomatik oran hesaplanır"
              />

              <ServiceFeeGauge
                rate={result.serviceFeeRateCalculated}
                grossProfit={result.grossProfit}
                serviceFeeAmount={result.serviceFeeAmount}
              />

              {result.serviceFeeWarning && (
                <div className={`flex items-start gap-2 border rounded-xl p-2.5 text-[10px] mt-2 ${
                  result.serviceFeeStatus === 'above_range' ? 'bg-red-50 border-red-200 text-red-700' :
                  result.serviceFeeStatus === 'below_range' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                  result.serviceFeeStatus === 'not_applicable' ? 'bg-slate-50 border-slate-200 text-slate-500' :
                  'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}>
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{result.serviceFeeWarning}</span>
                </div>
              )}
            </SectionCard>
          </div>

          {/* ─── ORTA PANEL: Finansal Sonuçlar ─── */}
          <div className="space-y-5">
            {/* Kâr/Zarar Ana Kart */}
            <div className={`rounded-2xl border-2 p-6 ${result.netProfitAfterServiceFee >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-navy-400 mb-1">Net Kâr / Zarar</p>
                  <p className={`text-4xl font-extrabold font-display leading-none ${result.netProfitAfterServiceFee >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    {result.netProfitAfterServiceFee >= 0 ? '+' : ''}{formatCurrency(result.netProfitAfterServiceFee)}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-brand-navy-500 mt-2">
                    <span>Brüt Kâr: <strong className="text-brand-navy-950">{formatCurrency(result.grossProfit)}</strong></span>
                    <span>Hizmet Bedeli: <strong className="text-brand-navy-950">{formatCurrency(result.serviceFeeAmount)}</strong></span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <RiskBadge level={result.riskLevel} />
                  {result.contractorRatioWarning && (
                    <div className="flex items-center gap-1 text-[9px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-2 py-1 rounded-full">
                      <AlertTriangle className="w-3 h-3" />
                      Düşük Müteahhit Payı
                    </div>
                  )}
                </div>
              </div>
              <ProfitMarginGauge margin={result.netProfitMarginAfterServiceFee} />
            </div>

            {/* Gelir / Gider Analizi */}
            <SectionCard title="Gelir & Gider Analizi" icon={<BarChart3 className="w-4 h-4" />}>
              <div className="space-y-2">
                {/* Gelir */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 mb-2">GELİRLER</p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-xs text-brand-navy-600">Satış Geliri</span>
                      <span className="text-xs font-bold text-brand-navy-950">{formatCurrency(result.estimatedRevenue)}</span>
                    </div>
                    {result.additionalRevenue > 0 && (
                      <div className="flex justify-between">
                        <span className="text-xs text-brand-navy-600">Ek Gelirler</span>
                        <span className="text-xs font-bold text-brand-navy-950">{formatCurrency(result.additionalRevenue)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-emerald-200 pt-1.5 mt-1.5">
                      <span className="text-xs font-bold text-emerald-700">Toplam Gelir</span>
                      <span className="text-sm font-extrabold text-emerald-700">{formatCurrency(result.totalRevenue)}</span>
                    </div>
                  </div>
                </div>

                {/* Gider */}
                <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-red-500 mb-2">GİDERLER</p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-xs text-brand-navy-600">Temel İnşaat Maliyeti</span>
                      <span className="text-xs font-bold text-brand-navy-950">{formatCurrency(result.baseConstructionCost)}</span>
                    </div>
                    {result.extraCosts > 0 && (
                      <div className="flex justify-between">
                        <span className="text-xs text-brand-navy-600">Ek Gider Kalemleri</span>
                        <span className="text-xs font-bold text-brand-navy-950">{formatCurrency(result.extraCosts)}</span>
                      </div>
                    )}
                    {result.contingencyCost > 0 && (
                      <div className="flex justify-between">
                        <span className="text-xs text-brand-navy-600">Beklenmeyen Gider (%{input.contingencyRate})</span>
                        <span className="text-xs font-bold text-brand-navy-950">{formatCurrency(result.contingencyCost)}</span>
                      </div>
                    )}
                    {result.serviceFeeAmount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-xs text-brand-navy-600">Hizmet Bedeli Gideri ({formatPercent(result.serviceFeeRateCalculated)})</span>
                        <span className="text-xs font-bold text-brand-navy-950">{formatCurrency(result.serviceFeeAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-red-200 pt-1.5 mt-1.5">
                      <span className="text-xs font-bold text-red-600">Toplam Gider</span>
                      <span className="text-sm font-extrabold text-red-600">{formatCurrency(result.totalCost)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* Eşik Değerler */}
            <SectionCard title="Eşik Değerler & Hedefler" icon={<Target className="w-4 h-4" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-brand-sand-50 border border-brand-sand-200 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <CheckCircle className="w-3.5 h-3.5 text-amber-500" />
                    <p className="text-[9px] font-bold uppercase tracking-wider text-brand-navy-500">Başabaş Satış Fiyatı</p>
                  </div>
                  <p className="text-base font-extrabold text-brand-navy-950">{formatCurrency(result.breakEvenSalePricePerM2)}</p>
                  <p className="text-[10px] text-brand-navy-400 mt-0.5">/ brüt m²</p>
                  <p className="text-[9px] text-brand-navy-400 mt-1 leading-tight">
                    Mevcut fiyatınız: {formatCurrency(input.salePricePerM2)} / m²
                    {input.salePricePerM2 > result.breakEvenSalePricePerM2
                      ? <span className="text-emerald-600 font-bold"> ✓ Üstünde</span>
                      : <span className="text-red-500 font-bold"> ✗ Altında</span>
                    }
                  </p>
                </div>

                <div className="bg-brand-sand-50 border border-brand-sand-200 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Target className="w-3.5 h-3.5 text-brand-navy-600" />
                    <p className="text-[9px] font-bold uppercase tracking-wider text-brand-navy-500">
                      Hedef Fiyat (%{input.targetProfitRate ?? 20})
                    </p>
                  </div>
                  <p className="text-base font-extrabold text-brand-navy-950">{formatCurrency(result.targetSalePricePerM2)}</p>
                  <p className="text-[10px] text-brand-navy-400 mt-0.5">/ brüt m²</p>
                  <p className="text-[9px] text-brand-navy-400 mt-1 leading-tight">
                    Mevcut - Hedef farkı: {formatCurrency(input.salePricePerM2 - result.targetSalePricePerM2)} / m²
                  </p>
                </div>
              </div>

              {/* Risk açıklaması */}
              <div className="mt-3 bg-brand-sand-50 border border-brand-sand-200 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="w-3.5 h-3.5 text-brand-navy-500" />
                  <p className="text-[9px] font-bold uppercase tracking-wider text-brand-navy-500">Risk Seviyesi Açıklaması</p>
                </div>
                <div className="space-y-1">
                  {[
                    { label: '≥ %20 Kâr Marjı', level: 'Düşük Risk', active: result.riskLevel === 'low', color: 'text-emerald-700' },
                    { label: '%10 – %20 Kâr Marjı', level: 'Orta Risk', active: result.riskLevel === 'medium', color: 'text-amber-600' },
                    { label: '< %10 Kâr Marjı', level: 'Yüksek Risk', active: result.riskLevel === 'high', color: 'text-red-600' },
                  ].map(({ label, level, active, color }) => (
                    <div key={level} className={`flex items-center justify-between text-[10px] px-2 py-1 rounded-lg ${active ? 'bg-brand-navy-100/60' : ''}`}>
                      <span className="text-brand-navy-500">{label}</span>
                      <span className={`font-bold ${active ? color : 'text-brand-navy-300'}`}>{level}</span>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>

            {/* Uyarı metni */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-amber-800 leading-relaxed font-medium">
                <strong>Ön Fizibilite Uyarısı:</strong> Bu hesaplama yaklaşık ön fizibilite amacıyla hazırlanmıştır.
                Gerçek maliyetler; proje detayları, piyasa koşulları, resmi giderler, finansman şartları ve satış sürecine göre değişebilir.
              </p>
            </div>
          </div>

          {/* ─── SAĞ PANEL: Senaryo Karşılaştırma ─── */}
          <div className="space-y-4">
            <SectionCard title="Senaryo Karşılaştırma" icon={<BarChart3 className="w-4 h-4" />}>
              <p className="text-[10px] text-brand-navy-500 mb-3 leading-relaxed">
                Farklı piyasa koşullarında projenizin kârlılık performansını karşılaştırın.
              </p>
              <div className="space-y-3">
                {scenarios.map((s, i) => (
                  <ScenarioCard key={s.label} scenario={s} isNormal={i === 1} />
                ))}
              </div>
            </SectionCard>

            {/* Hızlı karşılaştırma tablosu */}
            <SectionCard title="Karşılaştırma Tablosu" icon={<Layers className="w-4 h-4" />}>
              <div className="overflow-x-auto">
                <table className="w-full text-[10px] border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left py-1.5 px-2 font-bold text-brand-navy-500 uppercase tracking-wider"></th>
                      {scenarios.map((s) => (
                        <th key={s.label} className="text-right py-1.5 px-2 font-bold text-brand-navy-600 uppercase tracking-wider text-[9px]">
                          {s.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: 'Satış Fiyatı', fn: (s: typeof scenarios[0]) => `${formatCurrency(s.salePricePerM2)}/m²` },
                      { label: 'Maliyet', fn: (s: typeof scenarios[0]) => formatCurrency(s.totalCost) },
                      { label: 'Gelir', fn: (s: typeof scenarios[0]) => formatCurrency(s.totalRevenue) },
                      { label: 'Brüt Kâr', fn: (s: typeof scenarios[0]) => `${s.grossProfit >= 0 ? '+' : ''}${formatCurrency(s.grossProfit)}` },
                      { label: 'Hizmet Bedeli', fn: (s: typeof scenarios[0]) => formatCurrency(s.serviceFeeAmount) },
                      { label: 'Net Kâr', fn: (s: typeof scenarios[0]) => `${s.netProfitAfterServiceFee >= 0 ? '+' : ''}${formatCurrency(s.netProfitAfterServiceFee)}` },
                      { label: 'Net Marjı', fn: (s: typeof scenarios[0]) => formatPercent(s.netProfitMarginAfterServiceFee) },
                    ].map(({ label, fn }, ri) => (
                      <tr key={label} className={ri % 2 === 0 ? 'bg-brand-sand-50/60' : ''}>
                        <td className="py-1.5 px-2 font-semibold text-brand-navy-600">{label}</td>
                        {scenarios.map((s) => (
                          <td key={s.label} className={`py-1.5 px-2 text-right font-bold ${
                            label === 'Brüt Kâr' || label === 'Net Kâr'
                              ? (label === 'Brüt Kâr' ? s.grossProfit : s.netProfitAfterServiceFee) >= 0 ? 'text-emerald-600' : 'text-red-500'
                              : 'text-brand-navy-800'
                          }`}>
                            {fn(s)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>

        </div>
      </main>

      {/* PDF Yazdırma Raporu Şablonu (Sadece yazdırma modunda görünür) */}
      {showPdfReport && (
        <PdfProfitReport
          input={input}
          result={result}
          scenarios={scenarios}
          project={project}
        />
      )}
    </div>
  );
};
