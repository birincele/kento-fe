import React from 'react';
import { Project } from '../../../types/project';
import { getProjectAreaSummary } from '../../../utils/pdfData';
import { PdfHeader } from './PdfHeader';
import { PdfFooter } from './PdfFooter';
import { Award, Shield, FileText } from 'lucide-react';

interface PdfCoverPageProps {
  project: Project;
}

export const PdfCoverPage: React.FC<PdfCoverPageProps> = ({ project }) => {
  const summary = getProjectAreaSummary(project);

  return (
    <div className="pdf-page flex flex-col justify-between bg-white text-slate-900 select-text p-[16mm] min-h-[297mm] w-[210mm] box-border">
      <PdfHeader project={project} title="Kapak ve Proje Özeti" />

      <div className="flex-1 flex flex-col justify-center py-8">
        {/* Logo and Big Title */}
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-slate-900 rounded-3xl mx-auto flex items-center justify-center mb-6 border-2 border-amber-500 shadow-md">
            <span className="text-white font-display text-5xl font-extrabold tracking-tighter">K</span>
          </div>
          <h1 className="text-3xl font-extrabold font-display text-slate-900 uppercase tracking-tight leading-tight">
            {project.name}
          </h1>
          <h2 className="text-sm font-semibold text-amber-600 uppercase tracking-widest mt-3">
            Kentsel Dönüşüm & Kat Karşılığı Paylaşım Teklifi
          </h2>
          <div className="w-24 h-1 bg-amber-500 mx-auto mt-6 rounded-full" />
        </div>

        {/* Two Columns Info Details */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          {/* Proje Lokasyon & Künye Bilgileri */}
          <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-2 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-slate-700" />
              Proje Künyesi
            </h3>
            <table className="w-full text-xs text-slate-800 space-y-2">
              <tbody>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Müteahhit Firma:</td>
                  <td className="font-bold text-right text-slate-950">{project.contractorCompany}</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">İl / İlçe:</td>
                  <td className="font-bold text-right text-slate-950">{project.city} / {project.district}</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Ada / Parsel:</td>
                  <td className="font-bold text-right text-slate-950">{project.blockNo} Ada / {project.parcelNo} Parsel</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Pafta No:</td>
                  <td className="font-bold text-right text-slate-950">{project.sheetNo || '-'}</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Arsa Alanı:</td>
                  <td className="font-bold text-right text-slate-950">{project.landArea} m²</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* İmar & Planlama Özeti */}
          <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-200 pb-2 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-slate-700" />
              İmar ve Yapı Özeti
            </h3>
            <table className="w-full text-xs text-slate-800 space-y-2">
              <tbody>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Emsal (KAKS):</td>
                  <td className="font-bold text-right text-slate-950">{project.zoningInfo.emsal || '-'}</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">TAKS Oranı:</td>
                  <td className="font-bold text-right text-slate-950">{project.zoningInfo.taks || '-'}</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Kat Adedi:</td>
                  <td className="font-bold text-right text-slate-950">{project.zoningInfo.katAdedi || '-'} Kat</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Yapı Nizamı:</td>
                  <td className="font-bold text-right text-slate-950">{project.zoningInfo.yapiNizami || '-'}</td>
                </tr>
                <tr>
                  <td className="font-medium text-slate-500 py-1.5">Teklif Tarihi:</td>
                  <td className="font-bold text-right text-slate-950">{project.date}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Toplam Alan ve Paylaşım Özeti */}
        <div className="border border-slate-900 rounded-2xl p-6 bg-slate-900 text-white relative overflow-hidden shadow-lg">
          <div className="absolute right-0 top-0 opacity-5 font-display font-extrabold text-[130px] pointer-events-none -mr-6 -mt-12 select-none">
            %
          </div>
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            Genel Alan ve Paylaşım Oranları
          </h3>
          
          <div className="grid grid-cols-3 gap-4 text-center border-b border-slate-700/60 pb-5 mb-5">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider mb-1">Toplam Brüt İnşaat</span>
              <span className="text-2xl font-bold font-display text-white">{summary.totalGrossArea} m²</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider mb-1">Paylaşılabilir Alan</span>
              <span className="text-2xl font-bold font-display text-white">{summary.shareableArea} m²</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider mb-1">Ortak Altyapı Alanı</span>
              <span className="text-2xl font-bold font-display text-slate-300">{summary.totalCommonArea} m²</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 text-center">
            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/40">
              <span className="text-[9px] text-slate-400 block uppercase tracking-wider mb-0.5">Müteahhit Payı</span>
              <span className="text-2xl font-extrabold font-display text-white">%{summary.contractorRatio}</span>
              <span className="text-[10px] text-slate-350 block mt-1">({summary.contractorPayM2} m² Brüt)</span>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/40">
              <span className="text-[9px] text-slate-400 block uppercase tracking-wider mb-0.5">Hak Sahipleri Payı</span>
              <span className="text-2xl font-extrabold font-display text-amber-400">%{summary.landownerRatio}</span>
              <span className="text-[10px] text-amber-200 block mt-1">({summary.landownerPayM2} m² Brüt)</span>
            </div>
          </div>
        </div>
      </div>

      <PdfFooter pageNumber={1} />
    </div>
  );
};
