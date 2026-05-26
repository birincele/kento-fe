import React from 'react';
import { Project } from '../../../types/project';
import { generateWrittenShareText } from '../../../utils/writtenShareText';
import { PdfHeader } from './PdfHeader';
import { PdfFooter } from './PdfFooter';

interface PdfWrittenSharePageProps {
  project: Project;
}

export const PdfWrittenSharePage: React.FC<PdfWrittenSharePageProps> = ({ project }) => {
  const narrative = generateWrittenShareText(project);

  return (
    <div className="pdf-page flex flex-col justify-between bg-white text-slate-900 select-text p-[16mm] min-h-[297mm] w-[210mm] box-border">
      <PdfHeader project={project} title="Yazılı Paylaşım ve Oran Açıklaması" />

      <div className="flex-1 flex flex-col justify-start">
        <div className="mb-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            Detaylı Paylaşım ve Rasyo Raporu
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed border-b border-slate-100 pb-3">
            Proje paylaşım kurgusu, bağımsız bölüm dağılımları ve hedeflenen yasal paylaşım metrikleri hakkında detaylı açıklama.
          </p>
        </div>

        {/* Narrative text block */}
        <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 flex-1 max-h-[640px] overflow-y-auto">
          <div className="text-xs text-slate-800 leading-relaxed font-sans whitespace-pre-wrap space-y-4">
            {narrative}
          </div>
        </div>
      </div>

      <PdfFooter pageNumber={5} />
    </div>
  );
};
