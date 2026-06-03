import React from 'react';
import { Project } from '../../../types/project';
import { calculateOwnerSummaries } from '../../../utils/calculations';
import { PdfHeader } from './PdfHeader';
import { PdfFooter } from './PdfFooter';

interface PdfComparisonPageProps {
  project: Project;
  pageNumber: number;
}

export const PdfComparisonPage: React.FC<PdfComparisonPageProps> = ({ project, pageNumber }) => {
  const summaries = calculateOwnerSummaries(project.owners, project.floors);
  
  // Only include landowners who are active and marked for report
  const reportShares = (project.landownerShares || []).filter((s) => s.isActive && s.includeInReport);

  const rows = reportShares.map((share) => {
    // match the calculated summary based on the share ID
    // (since we generated the owner.id = share.id in syncLandownersToOwners)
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
      <PdfHeader project={project} title="Hak Payı Karşılaştırması" />

      <div className="flex-1 flex flex-col justify-start">
        <div className="mb-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            Eski / Yeni Hak Payı Karşılaştırması
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Mevcut arsa payları ve brüt alanlar ile projede hak sahiplerine tahsis edilen yeni değerlerin detaylı karşılaştırması aşağıda listelenmiştir.
          </p>
        </div>

        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-xs text-slate-800 border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white font-display text-left">
                <th className="p-3 border-r border-slate-700 font-bold uppercase">Hak Sahibi</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-right">Eski Arsa Payı</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-right">Eski Brüt m²</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-right">Yeni Brüt m²</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-right">Yeni Pay %</th>
                <th className="p-3 border-r border-slate-700 font-bold uppercase text-right">m² Farkı</th>
                <th className="p-3 font-bold uppercase text-right">Oran Farkı</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => {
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
                    <td className="p-3 font-bold border-r border-slate-200 text-slate-950">{row.name}</td>
                    <td className="p-3 border-r border-slate-200 text-right font-medium text-slate-700">%{row.oldSharePercent.toFixed(2)}</td>
                    <td className="p-3 border-r border-slate-200 text-right font-medium text-slate-700">{row.oldGrossM2.toFixed(2)} m²</td>
                    <td className="p-3 border-r border-slate-200 text-right font-bold text-slate-900">{row.newGrossM2.toFixed(2)} m²</td>
                    <td className="p-3 border-r border-slate-200 text-right font-bold text-slate-900">%{row.newSharePercent.toFixed(2)}</td>
                    <td className={`p-3 border-r border-slate-200 text-right ${diffM2Class}`}>
                      {signM2}{row.diffM2.toFixed(2)} m²
                    </td>
                    <td className={`p-3 text-right ${diffPercentClass}`}>
                      {signPercent}{row.diffPercent.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PdfFooter pageNumber={pageNumber} />
    </div>
  );
};
