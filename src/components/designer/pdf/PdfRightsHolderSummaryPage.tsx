import React from 'react';
import { Project } from '../../../types/project';
import { getRightsHolderSummaryRows } from '../../../utils/pdfData';
import { calculateOwnerSummaries } from '../../../utils/calculations';
import { PdfHeader } from './PdfHeader';
import { PdfFooter } from './PdfFooter';

interface PdfRightsHolderSummaryPageProps {
  project: Project;
}

export const PdfRightsHolderSummaryPage: React.FC<PdfRightsHolderSummaryPageProps> = ({ project }) => {
  const rows = getRightsHolderSummaryRows(project);

  const summaries = calculateOwnerSummaries(project.owners, project.floors);
  const reportShares = (project.landownerShares || []).filter((s) => s.isActive);
  const hasComparison = project.showLandownerComparisonInReport && reportShares.length > 0;

  const comparisonRows = reportShares.map((share) => {
    const summary = summaries.find((s) => s.ownerId === share.id);
    const newGrossM2 = summary ? summary.totalGrossM2 : 0;
    const newSharePercent = summary ? summary.calculatedSharePercent : 0;
    
    const diffM2 = newGrossM2 - share.oldGrossM2;
    const diffPercent = newSharePercent - share.oldSharePercent;

    return {
      name: share.name,
      oldGrossM2: share.oldGrossM2,
      oldSharePercent: share.oldSharePercent,
      newGrossM2,
      newSharePercent,
      diffM2,
      diffPercent,
    };
  });

  return (
    <div className="pdf-page flex flex-col justify-between bg-white text-slate-900 select-text p-[16mm] min-h-[297mm] w-[210mm] box-border">
      <PdfHeader project={project} title="Hak Sahibi Paylaşım Özeti" />

      <div className="flex-1 flex flex-col justify-start">
        <div className="mb-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            Hak Sahipleri Paylaşım ve Dağılım Özeti
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Projedeki paydaşlara tahsis edilen toplam brüt m² alanlar, paylaşım oranları ve atanan tüm bağımsız bölümlerin listesi aşağıda özetlenmiştir.
          </p>
        </div>

        {/* Hak Sahipleri Özeti Tablosu */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-xs text-slate-800 border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white font-display text-left">
                <th className="p-3 border-r border-slate-700 font-bold uppercase">Hak Sahibi</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-center">Renk / Harf</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-right">Toplam Brüt m²</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-right">Paylaşım Oranı</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase">Aldığı Bölümler</th>
                <th className="p-3 font-bold uppercase">Not</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr 
                  key={idx} 
                  className={`border-b border-slate-200 hover:bg-slate-50 transition-colors ${
                    idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'
                  }`}
                >
                  <td className="p-3 font-bold border-r border-slate-200 text-slate-950">{row.ownerName}</td>
                  <td className="p-3 border-r border-slate-200">
                    <div className="flex items-center justify-center gap-1.5">
                      <span 
                        className="w-4 h-4 rounded-full shrink-0 border border-slate-200 shadow-sm" 
                        style={{ backgroundColor: row.ownerColor }} 
                      />
                      <span className="text-[10px] font-bold text-slate-500">{row.ownerLetter}</span>
                    </div>
                  </td>
                  <td className="p-3 border-r border-slate-200 text-right font-extrabold text-slate-900">{row.totalGrossM2} m²</td>
                  <td className="p-3 border-r border-slate-200 text-right font-bold text-slate-950">
                    {row.ownerName === 'Ortak Alan' || row.ownerName === 'Ortak' || row.ownerName === 'Ortak Kullanım' ? '-' : `%${row.sharePercent}`}
                  </td>
                  <td className="p-3 border-r border-slate-200 font-medium text-slate-700 max-w-[200px] truncate" title={row.sectionsReceived}>
                    {row.sectionsReceived}
                  </td>
                  <td className="p-3 text-[10px] text-slate-500 italic font-medium">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {hasComparison && (
          <div className="mt-8">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-brand-navy-800 rounded-full inline-block"></span>
              Eski / Yeni Hak Payı Karşılaştırması
            </h4>
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-[10px] text-slate-800 border-collapse">
                <thead>
                  <tr className="bg-slate-800 text-white font-display text-left">
                    <th className="p-2 border-r border-slate-600 font-bold uppercase">Hak Sahibi</th>
                    <th className="p-2 border-r border-slate-600 font-bold uppercase text-right">Eski Pay</th>
                    <th className="p-2 border-r border-slate-600 font-bold uppercase text-right">Eski Brüt</th>
                    <th className="p-2 border-r border-slate-600 font-bold uppercase text-right">Yeni Brüt</th>
                    <th className="p-2 border-r border-slate-600 font-bold uppercase text-right">Yeni Pay</th>
                    <th className="p-2 border-r border-slate-600 font-bold uppercase text-right">m² Farkı</th>
                    <th className="p-2 font-bold uppercase text-right">Oran Farkı</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, idx) => {
                    const diffM2Class = row.diffM2 >= 0 ? 'text-green-600 font-bold' : 'text-red-600 font-bold';
                    const diffPercentClass = row.diffPercent >= 0 ? 'text-green-600 font-bold' : 'text-red-600 font-bold';
                    const signM2 = row.diffM2 > 0 ? '+' : '';
                    const signPercent = row.diffPercent > 0 ? '+' : '';

                    return (
                      <tr 
                        key={idx} 
                        className={`border-b border-slate-200 hover:bg-slate-50 transition-colors ${
                          idx % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'
                        }`}
                      >
                        <td className="p-2 font-bold border-r border-slate-200 text-slate-950">{row.name}</td>
                        <td className="p-2 border-r border-slate-200 text-right font-medium text-slate-700">%{row.oldSharePercent.toFixed(2)}</td>
                        <td className="p-2 border-r border-slate-200 text-right font-medium text-slate-700">{row.oldGrossM2.toFixed(2)} m²</td>
                        <td className="p-2 border-r border-slate-200 text-right font-bold text-slate-900">{row.newGrossM2.toFixed(2)} m²</td>
                        <td className="p-2 border-r border-slate-200 text-right font-bold text-slate-900">%{row.newSharePercent.toFixed(2)}</td>
                        <td className={`p-2 border-r border-slate-200 text-right ${diffM2Class}`}>
                          {signM2}{row.diffM2.toFixed(2)} m²
                        </td>
                        <td className={`p-2 text-right ${diffPercentClass}`}>
                          {signPercent}{row.diffPercent.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <PdfFooter pageNumber={4} />
    </div>
  );
};
