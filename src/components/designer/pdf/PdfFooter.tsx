import React from 'react';

interface PdfFooterProps {
  pageNumber: number;
  totalPages?: number;
}

export const PdfFooter: React.FC<PdfFooterProps> = ({ pageNumber, totalPages = 6 }) => {
  return (
    <div className="flex justify-between items-center border-t border-slate-200 pt-3 mt-auto text-slate-400 text-[8px] uppercase tracking-widest font-display font-medium w-full shrink-0">
      <span>KENTİVA PREMİUM TEKLİF YÖNETİMİ</span>
      <span>SAYFA {pageNumber} / {totalPages}</span>
    </div>
  );
};
