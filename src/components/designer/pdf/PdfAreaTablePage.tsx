import React from 'react';
import { Project } from '../../../types/project';
import { getPdfAreaRows } from '../../../utils/pdfData';
import { PdfHeader } from './PdfHeader';
import { PdfFooter } from './PdfFooter';

interface PdfAreaTablePageProps {
  project: Project;
}

export const PdfAreaTablePage: React.FC<PdfAreaTablePageProps> = ({ project }) => {
  const rows = getPdfAreaRows(project);

  return (
    <div className="pdf-page flex flex-col justify-between bg-white text-slate-900 select-text p-[16mm] min-h-[297mm] w-[210mm] box-border">
      <PdfHeader project={project} title="Kat Bazlı Alan Tablosu" />

      <div className="flex-1 flex flex-col justify-start">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            Detaylı Bağımsız Bölüm ve Metraj Listesi
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Aşağıdaki tabloda projedeki tüm katlara ait bağımsız bölümlerin brüt/net alanları, pay sahibi atamaları ve teknik detayları yer almaktadır.
          </p>
        </div>

        {/* Metraj Tablosu */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex-1 max-h-[720px] overflow-y-auto">
          <table className="w-full text-[9px] text-slate-800 border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white font-display text-left">
                <th className="p-2 border-r border-slate-700 font-bold uppercase">Kat</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase">Bölüm / Element</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase">Tip</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase text-right">Brüt m²</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase text-right">Net m²</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase">Cephe</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase">Balkon</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase text-center">Ortak Alan?</th>
                <th className="p-2 border-r border-slate-700 font-bold uppercase text-center">Paylaşıma Dahil?</th>
                <th className="p-2 font-bold uppercase">Hak Sahibi</th>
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
                  <td className="p-2 font-semibold border-r border-slate-200">{row.floorName}</td>
                  <td className="p-2 font-bold border-r border-slate-200 text-slate-950">{row.elementName}</td>
                  <td className="p-2 border-r border-slate-200">{row.type}</td>
                  <td className="p-2 border-r border-slate-200 text-right font-bold text-slate-900 text-nowrap">
                    {row.grossM2} m²
                  </td>
                  <td className="p-2 border-r border-slate-200 text-right text-nowrap">
                    {row.netM2} m²
                  </td>
                  <td className="p-2 border-r border-slate-200">{row.facade}</td>
                  <td className="p-2 border-r border-slate-200 font-medium">{row.hasBalcony}</td>
                  <td className="p-2 border-r border-slate-200 text-center">{row.isCommon}</td>
                  <td className="p-2 border-r border-slate-200 text-center font-medium">{row.includeInShare}</td>
                  <td className="p-2 flex items-center gap-1.5">
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-200" 
                      style={{ backgroundColor: row.ownerColor }} 
                    />
                    <span className="truncate max-w-[80px] font-semibold">{row.ownerName}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Disclaimer Text */}
        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl text-[9px] text-slate-650 font-medium italic leading-normal select-none">
          ℹ️ Çatı piyesi ve dubleks alanlar, ilgili bağımsız bölümle bağlantılı kullanım alanı olarak değerlendirilmiş ve hak sahibi paylaşım hesabına dahil edilmiştir.
        </div>
      </div>

      <PdfFooter pageNumber={3} />
    </div>
  );
};
