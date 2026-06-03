import React from 'react';
import { Project } from '../../../types/project';
import { Award } from 'lucide-react';

interface PdfHeaderProps {
  project: Project;
  title: string;
}

export const PdfHeader: React.FC<PdfHeaderProps> = ({ project, title }) => {
  return (
    <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-6 text-slate-500 text-[10px] w-full shrink-0">
      <div className="flex items-center gap-1.5">
        <div className="p-1 bg-slate-900 text-amber-500 rounded font-bold text-[10px] flex items-center justify-center w-5 h-5">
          K
        </div>
        <span className="font-display font-bold tracking-widest text-slate-800 uppercase">
          KENTİVA TEKLİF RAPORU
        </span>
        <span className="text-slate-350">|</span>
        <span className="font-medium text-slate-650">{title}</span>
      </div>
      <div className="text-right">
        <span className="block font-semibold text-slate-700">{project.contractorCompany}</span>
        <span className="text-[9px] text-slate-400">Tarih: {project.date}</span>
      </div>
    </div>
  );
};
