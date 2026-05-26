import React from 'react';
import {
  ProfitAnalysisInput,
  ProfitAnalysisResult,
  ScenarioResult,
} from '../../types/profitAnalysis';
import { Project } from '../../types/project';
import {
  formatCurrency,
  formatM2,
  formatPercent,
} from '../../utils/profitAnalysis';

interface PdfProfitReportProps {
  input: ProfitAnalysisInput;
  result: ProfitAnalysisResult;
  scenarios: ScenarioResult[];
  project: Project | null;
}
const PdfServiceFeeGauge: React.FC<{
  rate: number;
  grossProfit: number;
  serviceFeeAmount: number;
}> = ({ rate, grossProfit, serviceFeeAmount }) => {
  if (grossProfit <= 0 || serviceFeeAmount <= 0) return null;

  const maxGaugeVal = 6;
  const pct = Math.min(100, Math.max(0, (rate / maxGaugeVal) * 100));

  let pointerColor = '#64748b'; // slate-500
  let statusText = '';
  let bgClass = 'bg-slate-100/50';
  let borderStyle = 'border-slate-200';

  if (rate < 2) {
    pointerColor = '#d97706'; // amber-600
    statusText = 'Düşük Bedel (%2 Altı)';
    bgClass = 'bg-amber-50/50';
    borderStyle = 'border-amber-200';
  } else if (rate > 4) {
    pointerColor = '#e11d48'; // rose-600
    statusText = 'Yüksek Bedel (%4 Üstü)';
    bgClass = 'bg-red-50/50';
    borderStyle = 'border-red-200';
  } else {
    pointerColor = '#059669'; // emerald-600
    statusText = 'Önerilen Aralık (%2 - %4)';
    bgClass = 'bg-emerald-50/50';
    borderStyle = 'border-emerald-200';
  }

  return (
    <div className={`mt-3 p-3 border rounded-xl ${bgClass} ${borderStyle}`} style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Hizmet Bedeli Oranı (Net Kâra Göre)</span>
        <span className="text-xs font-extrabold" style={{ color: pointerColor }}>%{rate.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
      </div>

      {/* Visual Scale representation */}
      <div className="relative pt-3 pb-1.5">
        {/* The multi-colored track */}
        <div className="h-2 w-full rounded-full flex overflow-hidden bg-slate-200" style={{ border: '1px solid #e2e8f0' }}>
          {/* 0% - 2% segment */}
          <div className="h-full w-1/3 bg-amber-200/50" style={{ borderRight: '1px solid white' }} />
          {/* 2% - 4% segment (Recommended) */}
          <div className="h-full w-1/3 bg-emerald-400/50" style={{ borderRight: '1px solid white' }} />
          {/* 4% - 6% segment */}
          <div className="h-full w-1/3 bg-rose-300/50" />
        </div>

        {/* Floating Pointer / Marker */}
        <div
          className="absolute top-0.5 -ml-1 flex flex-col items-center"
          style={{ left: `${pct}%`, transition: 'none' }}
        >
          {/* Arrow pointer */}
          <div
            className="w-0 h-0 border-l-[5px] border-r-[5px] border-b-[5px] border-l-transparent border-r-transparent"
            style={{ borderBottomColor: pointerColor }}
          />
          {/* Marker pin point */}
          <div
            className="w-2.5 h-2.5 rounded-full border border-white"
            style={{ backgroundColor: pointerColor, boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}
          />
        </div>
      </div>

      {/* Labels & Scale numbers */}
      <div className="flex justify-between text-[7px] font-bold text-slate-400 px-0.5">
        <span>%0</span>
        <span className="text-slate-600 font-extrabold">%2 (Min)</span>
        <span className="text-slate-600 font-extrabold">%4 (Max)</span>
        <span>%6+</span>
      </div>

      {/* Status badge/description */}
      <div className="mt-2 flex items-center justify-between text-[8px] font-semibold text-slate-500 border-t border-slate-200/60 pt-1.5">
        <span>Durum:</span>
        <span className="font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded" style={{ color: pointerColor, backgroundColor: 'white', border: `1px solid ${pointerColor}40` }}>
          {statusText}
        </span>
      </div>
    </div>
  );
};

export const PdfProfitReport: React.FC<PdfProfitReportProps> = ({
  input,
  result,
  scenarios,
  project,
}) => {
  const isProfit = result.grossProfit >= 0;
  const profitSign = isProfit ? '+' : '';
  const dateStr = new Date().toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Diagnostic log for print troubleshooting
  console.log("PDF report rendered", { input, result, scenarios });

  return (
    <div className="profit-pdf-report">
      {/* Yazdırma Modu CSS Kuralları */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media screen {
          .profit-pdf-report {
            position: fixed;
            left: -9999px;
            top: 0;
            width: 210mm;
            background: white;
          }
        }

        @media print {
          body * {
            visibility: hidden !important;
          }

          .profit-pdf-report,
          .profit-pdf-report * {
            visibility: visible !important;
          }

          .profit-pdf-report {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            background: white !important;
            z-index: 9999 !important;
          }

          .pdf-page {
            width: 210mm !important;
            min-height: 297mm !important;
            padding: 16mm !important;
            margin: 0 !important;
            background: white !important;
            page-break-after: always !important;
            break-after: page !important;
            box-sizing: border-box;
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }

          .no-print {
            display: none !important;
          }

          /* General styling resets for high quality printing */
          @page {
            size: A4;
            margin: 0;
          }
          html, body {
            width: 210mm;
            height: 297mm;
            background: white !important;
            color: #0f172a !important;
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .shadow-premium, .shadow-md, .shadow-lg {
            box-shadow: none !important;
          }
          .border {
            border-color: #cbd5e1 !important;
          }
          .bg-emerald-50 { background-color: #ecfdf5 !important; }
          .bg-red-50 { background-color: #fef2f2 !important; }
          .bg-amber-50 { background-color: #fffbeb !important; }
          .bg-slate-50 { background-color: #f8fafc !important; }
          .text-emerald-700 { color: #047857 !important; }
          .text-red-600 { color: #dc2626 !important; }
          .text-amber-700 { color: #b45309 !important; }
        }
      `}} />

      {/* SAYFA 1: Kapak, Özet Kartları ve Gelir/Gider Analizi */}
      <div className="pdf-page">
        {/* Üst Kısım: Kapak / Başlık */}
        <div>
          <div className="flex items-center justify-between pb-6 border-b-2 border-slate-900 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
                <span className="text-white font-extrabold text-xl">K</span>
              </div>
              <div>
                <span className="font-extrabold tracking-widest text-slate-900 uppercase text-lg block">Kentiva</span>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Gayrimenkul Geliştirme Teknolojileri</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider">Rapor Tarihi</span>
              <span className="text-xs font-bold text-slate-900">{dateStr}</span>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-display mb-4">
              Kar / Zarar Analiz Raporu
            </h1>
            
            <div className="grid grid-cols-2 gap-y-3 bg-slate-50 rounded-2xl p-5 border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Proje Adı</span>
                <span className="text-sm font-bold text-slate-900">{project?.name || input.projectName || 'Belirtilmemiş Proje'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">İl / İlçe</span>
                <span className="text-sm font-bold text-slate-900">
                  {project?.city || project?.district 
                    ? `${project.city || ''} / ${project.district || ''}` 
                    : 'Belirtilmemiş'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Ada / Parsel</span>
                <span className="text-sm font-bold text-slate-900">
                  {project?.blockNo || project?.parcelNo 
                    ? `Ada: ${project.blockNo || '-'} / Parsel: ${project.parcelNo || '-'}` 
                    : 'Belirtilmemiş'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Müteahhit Firma</span>
                <span className="text-sm font-bold text-slate-900">{project?.contractorCompany || 'Belirtilmemiş'}</span>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Hizmet Veren Kişi / Firma</span>
                <span className="text-sm font-bold text-slate-900">{input.serviceProviderName || 'Belirtilmemiş'}</span>
              </div>
            </div>
          </div>

          {/* Özet Kartları */}
          <div className="mb-8">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3">2. Finansal ve Alansal Özet</h2>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Toplam İnşaat Alanı</span>
                <span className="text-sm font-extrabold text-slate-900">{formatM2(input.totalConstructionArea)}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Müt. Satılabilir Alan</span>
                <span className="text-sm font-extrabold text-slate-900">{formatM2(input.contractorSellableArea)}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Toplam Maliyet</span>
                <span className="text-sm font-extrabold text-slate-900">{formatCurrency(result.totalCost)}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Tahmini Satış Geliri</span>
                <span className="text-sm font-extrabold text-slate-900">{formatCurrency(result.totalRevenue)}</span>
              </div>
              <div className={`border rounded-xl p-3.5 ${isProfit ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Brüt Kâr / Zarar</span>
                <span className={`text-sm font-extrabold ${isProfit ? 'text-emerald-700' : 'text-red-600'}`}>
                  {profitSign}{formatCurrency(result.grossProfit)}
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Hizmet Bedeli ({formatPercent(result.serviceFeeRateCalculated)})</span>
                <span className="text-sm font-extrabold text-slate-900">{formatCurrency(result.serviceFeeAmount)}</span>
              </div>
              <div className={`border rounded-xl p-3.5 col-span-2 ${result.netProfitAfterServiceFee >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Net Kâr / Zarar</span>
                <span className={`text-base font-extrabold ${result.netProfitAfterServiceFee >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {result.netProfitAfterServiceFee >= 0 ? '+' : ''}{formatCurrency(result.netProfitAfterServiceFee)}
                </span>
                <span className="text-[9px] text-slate-500 font-medium block mt-0.5">Net Marj: {formatPercent(result.netProfitMarginAfterServiceFee)}</span>
              </div>
              <div className={`border rounded-xl p-3.5 ${result.riskLevel === 'low' ? 'bg-emerald-50 border-emerald-200' : result.riskLevel === 'medium' ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200'}`}>
                <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Risk Seviyesi</span>
                <span className={`text-sm font-extrabold block ${result.riskLevel === 'low' ? 'text-emerald-700' : result.riskLevel === 'medium' ? 'text-amber-700' : 'text-red-600'}`}>
                  {result.riskLevel === 'low' ? 'Düşük Risk' : result.riskLevel === 'medium' ? 'Orta Risk' : 'Yüksek Risk'}
                </span>
              </div>
            </div>
          </div>

          {/* Gelir & Gider Analizi Tablosu */}
          <div>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3">3. Gelir & Gider Analizi</h2>
            <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="py-2.5 px-4 text-left font-bold text-slate-700">Analiz Kalemi</th>
                  <th className="py-2.5 px-4 text-right font-bold text-slate-700">Tutar (TL)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-2 px-4 text-slate-600 font-medium">Satış Geliri</td>
                  <td className="py-2 px-4 text-right text-slate-900 font-bold">{formatCurrency(result.estimatedRevenue)}</td>
                </tr>
                {result.additionalRevenue > 0 && (
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-4 text-slate-600 font-medium">Ek Gelirler (Otopark, Ticari vb.)</td>
                    <td className="py-2 px-4 text-right text-slate-900 font-bold">{formatCurrency(result.additionalRevenue)}</td>
                  </tr>
                )}
                <tr className="border-b border-slate-200 bg-emerald-50/40">
                  <td className="py-2 px-4 text-emerald-800 font-bold">Toplam Gelir</td>
                  <td className="py-2 px-4 text-right text-emerald-800 font-extrabold">{formatCurrency(result.totalRevenue)}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-2 px-4 text-slate-600 font-medium">Temel İnşaat Maliyeti</td>
                  <td className="py-2 px-4 text-right text-slate-900 font-bold">{formatCurrency(result.baseConstructionCost)}</td>
                </tr>
                {result.extraCosts > 0 && (
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-4 text-slate-600 font-medium">Ek Gider Kalemleri (Hafriyat, Proje, Şantiye vb.)</td>
                    <td className="py-2 px-4 text-right text-slate-900 font-bold">{formatCurrency(result.extraCosts)}</td>
                  </tr>
                )}
                {result.contingencyCost > 0 && (
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-4 text-slate-600 font-medium">Beklenmeyen Gider Payı (%{input.contingencyRate})</td>
                    <td className="py-2 px-4 text-right text-slate-900 font-bold">{formatCurrency(result.contingencyCost)}</td>
                  </tr>
                )}
                <tr className="border-b border-slate-200 bg-red-50/40">
                  <td className="py-2 px-4 text-red-800 font-bold">Toplam Gider</td>
                  <td className="py-2 px-4 text-right text-red-800 font-extrabold">{formatCurrency(result.totalCost)}</td>
                </tr>
                <tr className={`border-b border-slate-200 ${isProfit ? 'bg-emerald-50' : 'bg-red-50'}`}>
                  <td className={`py-2 px-4 font-bold ${isProfit ? 'text-emerald-700' : 'text-red-600'}`}>Brüt Kâr / Zarar</td>
                  <td className={`py-2 px-4 text-right font-bold ${isProfit ? 'text-emerald-700' : 'text-red-600'}`}>
                    {profitSign}{formatCurrency(result.grossProfit)}
                  </td>
                </tr>
                {result.serviceFeeAmount > 0 && (
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-4 text-slate-600 font-medium">Hizmet Bedeli Gideri ({formatPercent(result.serviceFeeRateCalculated)} · {input.serviceProviderName || 'Belirtilmemiş'})</td>
                    <td className="py-2 px-4 text-right text-slate-900 font-bold">{formatCurrency(result.serviceFeeAmount)}</td>
                  </tr>
                )}
                <tr className={result.netProfitAfterServiceFee >= 0 ? 'bg-emerald-50' : 'bg-red-50'}>
                  <td className={`py-2.5 px-4 font-extrabold ${result.netProfitAfterServiceFee >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>Net Kâr / Zarar</td>
                  <td className={`py-2.5 px-4 text-right font-extrabold ${result.netProfitAfterServiceFee >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    {result.netProfitAfterServiceFee >= 0 ? '+' : ''}{formatCurrency(result.netProfitAfterServiceFee)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-200 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
          <span>Kentiva Kar/Zarar Analiz Raporu</span>
          <span>Sayfa 1 / 2</span>
        </div>
      </div>

      {/* SAYFA 2: Eşik Değerler, Senaryo Karşılaştırması, Risk ve Fizibilite Notu */}
      <div className="pdf-page">
        <div>
          {/* Eşik Değerler ve Hedefler */}
          <div className="mb-8">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3">4. Eşik Değerler ve Hedefler</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Başabaş Satış Fiyatı</span>
                <span className="text-lg font-extrabold text-slate-900 block">{formatCurrency(result.breakEvenSalePricePerM2)} / m²</span>
                <span className="text-[9px] text-slate-400 font-medium block mt-1 leading-tight">
                  Projenin kâr ve zarar etmediği, maliyetlerin tamamen kurtarıldığı minimum satış fiyatı eşiği.
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Hedef Kâr İçerir Satış Fiyatı</span>
                <span className="text-lg font-extrabold text-slate-900 block">{formatCurrency(result.targetSalePricePerM2)} / m²</span>
                <span className="text-[9px] text-slate-400 font-medium block mt-1 leading-tight">
                  Belirlenen %{input.targetProfitRate ?? 20} hedef kâr marjına ulaşmak için gerekli olan satış birim fiyatı.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Maliyet Üzerinden Getiri</span>
                <span className="text-base font-extrabold text-slate-900 block">{formatPercent(result.returnOnCost)}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider mb-1">Hedef Kâr Marjı</span>
                <span className="text-base font-extrabold text-slate-900 block">{formatPercent(input.targetProfitRate ?? 20)}</span>
              </div>
            </div>
          </div>

          {/* Senaryo Karşılaştırma */}
          <div className="mb-8">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3">5. Senaryo Karşılaştırmaları</h2>
            <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="py-2.5 px-2 text-left font-bold text-slate-700">Senaryo</th>
                  <th className="py-2.5 px-2 text-right font-bold text-slate-700">Satış/m²</th>
                  <th className="py-2.5 px-2 text-right font-bold text-slate-700">Maliyet</th>
                  <th className="py-2.5 px-2 text-right font-bold text-slate-700">Gelir</th>
                  <th className="py-2.5 px-2 text-right font-bold text-slate-700">Brüt Kâr</th>
                  <th className="py-2.5 px-2 text-right font-bold text-slate-700">Hizmet</th>
                  <th className="py-2.5 px-2 text-right font-bold text-slate-700">Net Kâr</th>
                  <th className="py-2.5 px-2 text-right font-bold text-slate-700">Net Marj</th>
                  <th className="py-2.5 px-2 text-center font-bold text-slate-700">Risk</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s, idx) => {
                  const isScProfit = s.grossProfit >= 0;
                  const isNetProfit = s.netProfitAfterServiceFee >= 0;
                  const isNormal = idx === 1;
                  return (
                    <tr key={s.label} className={`border-b border-slate-200 ${isNormal ? 'bg-slate-50 font-semibold' : ''}`}>
                      <td className="py-2 px-2 text-slate-800 font-bold">{s.label}</td>
                      <td className="py-2 px-2 text-right text-slate-600">{formatCurrency(s.salePricePerM2)}</td>
                      <td className="py-2 px-2 text-right text-slate-600">{formatCurrency(s.totalCost)}</td>
                      <td className="py-2 px-2 text-right text-slate-600">{formatCurrency(s.totalRevenue)}</td>
                      <td className={`py-2 px-2 text-right font-bold ${isScProfit ? 'text-emerald-700' : 'text-red-600'}`}>
                        {isScProfit ? '+' : ''}{formatCurrency(s.grossProfit)}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-600">
                        {formatCurrency(s.serviceFeeAmount)}
                        <span className="text-[8px] text-slate-400 block font-normal">{formatPercent(s.serviceFeeRateCalculated)}</span>
                      </td>
                      <td className={`py-2 px-2 text-right font-extrabold ${isNetProfit ? 'text-emerald-700' : 'text-red-600'}`}>
                        {isNetProfit ? '+' : ''}{formatCurrency(s.netProfitAfterServiceFee)}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-700 font-bold">{formatPercent(s.netProfitMarginAfterServiceFee)}</td>
                      <td className="py-2 px-2 text-center">
                        <span className={`inline-block px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wider rounded-full border ${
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

          {/* Risk Seviyesi Açıklaması */}
          <div className="mb-8 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h2 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-2.5">6. Risk Seviyesi Açıklamaları</h2>
            <div className="space-y-1.5 text-[10px] text-slate-600">
              <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                <span className="font-semibold text-emerald-700">%20 Üzeri Kâr Marjı (Düşük Risk)</span>
                <span>Projenin finansal gücü ve sürdürülebilirliği yüksek, piyasa risklerine karşı korunaklıdır.</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200/50">
                <span className="font-semibold text-amber-700">%10 - %20 Arası Kâr Marjı (Orta Risk)</span>
                <span>Piyasa dalgalanmaları veya beklenmeyen maliyet artışları kârlılığı etkileyebilir. Yakından izlenmelidir.</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="font-semibold text-red-600">%10 Altı Kâr Marjı (Yüksek Risk)</span>
                <span>Projenin kâr hassasiyeti son derece yüksektir. En ufak maliyet artışı projeyi zarara uğratabilir.</span>
              </div>
            </div>
          </div>

          {/* Hizmet Bedeli Değerlendirme */}
          {result.serviceFeeWarning && (
            <div className={`mb-4 border rounded-xl p-3.5 ${
              result.serviceFeeStatus === 'above_range' ? 'bg-red-50 border-red-200' :
              result.serviceFeeStatus === 'below_range' ? 'bg-amber-50 border-amber-200' :
              result.serviceFeeStatus === 'not_applicable' ? 'bg-slate-50 border-slate-200' :
              'bg-emerald-50 border-emerald-200'
            }`}>
              <span className="text-[10px] font-bold uppercase block tracking-wider mb-1 text-slate-700">Hizmet Bedeli Değerlendirmesi</span>
              <p className="text-[10px] leading-relaxed font-medium text-slate-600">{result.serviceFeeWarning}</p>
              
              <PdfServiceFeeGauge
                rate={result.serviceFeeRateCalculated}
                grossProfit={result.grossProfit}
                serviceFeeAmount={result.serviceFeeAmount}
              />

              <p className="text-[9px] text-slate-400 mt-1.5 leading-tight">
                Hizmet bedeli, projeyi getiren kişi veya hizmet sağlayıcı için brüt kâr üzerinden hesaplanan yaklaşık komisyon gideridir. Önerilen aralık %2 - %4 olarak değerlendirilmiştir.
              </p>
            </div>
          )}

          {/* Ön Fizibilite Notu */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <span className="text-[10px] font-bold text-amber-700 uppercase block tracking-wider mb-1">7. Ön Fizibilite Notu</span>
            <p className="text-[10px] text-amber-800 leading-relaxed font-medium">
              Bu rapor yaklaşık ön fizibilite amacıyla hazırlanmıştır. Gerçek maliyetler; proje detayları, piyasa koşulları, resmi giderler, finansman şartları ve satış sürecine göre değişebilir.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-200 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
          <span>Kentiva Kar/Zarar Analiz Raporu</span>
          <span>Sayfa 2 / 2</span>
        </div>
      </div>
    </div>
  );
};
