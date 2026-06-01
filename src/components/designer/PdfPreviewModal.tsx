import React, { useState } from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { X, Printer, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { PdfCoverPage } from './pdf/PdfCoverPage';
import { PdfSchemePage } from './pdf/PdfSchemePage';
import { PdfAreaTablePage } from './pdf/PdfAreaTablePage';
import { PdfRightsHolderSummaryPage } from './pdf/PdfRightsHolderSummaryPage';
import { PdfWrittenSharePage } from './pdf/PdfWrittenSharePage';
import { PdfSignaturePage } from './pdf/PdfSignaturePage';

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ isOpen, onClose }) => {
  const { project } = useOfferDesignerStore();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const totalPages = 6;
  
  if (!isOpen || !project) return null;

  const handlePrint = () => {
    window.print();
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case 1:
        return <PdfCoverPage project={project} />;
      case 2:
        return <PdfSchemePage project={project} />;
      case 3:
        return <PdfAreaTablePage project={project} />;
      case 4:
        return <PdfRightsHolderSummaryPage project={project} />;
      case 5:
        return <PdfWrittenSharePage project={project} />;
      case 6:
        return <PdfSignaturePage project={project} pageNumber={6} />;
      default:
        return <PdfCoverPage project={project} />;
    }
  };

  return (
    <>
      {/* Modal Container (Screen only) */}
      <div className="fixed inset-0 z-50 overflow-y-auto bg-brand-navy-950/40 backdrop-blur-sm flex justify-center items-center p-4 md:p-6 no-print">
        <div className="bg-brand-sand-100 rounded-3xl w-full max-w-5xl shadow-2xl flex flex-col h-[90vh] overflow-hidden border border-brand-sand-200">
          
          {/* Modal Header */}
          <div className="bg-white px-6 py-4 border-b border-brand-sand-200 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-brand-gold-100 text-brand-gold-700 rounded-lg">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold font-display text-brand-navy-950 uppercase tracking-wider">
                  Teklif Dokümanı Önizleme
                </h2>
                <p className="text-[10px] text-brand-navy-500 mt-0.5">
                  A4 baskı formatı. PDF olarak kaydetmek için Yazdır butonunu kullanıp "PDF Olarak Kaydet" seçin.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Page Navigation */}
              <div className="flex items-center gap-1.5 bg-brand-sand-100 rounded-xl p-1 border border-brand-sand-200 text-xs">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-1 text-brand-navy-800 hover:bg-white rounded-lg transition-colors disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-bold text-brand-navy-950 px-2 min-w-[75px] text-center">
                  Sayfa {currentPage} / {totalPages}
                </span>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1 text-brand-navy-800 hover:bg-white rounded-lg transition-colors disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 bg-brand-navy-800 hover:bg-brand-navy-950 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                <Printer className="w-4 h-4" />
                Yazdır / PDF Oluştur
              </button>
              
              <button
                onClick={onClose}
                className="p-2 text-brand-navy-450 hover:text-brand-navy-850 hover:bg-brand-sand-100 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Scrollable Body showing selected preview page */}
          <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-brand-sand-50/70">
            <div className="select-text">
              {renderActivePage()}
            </div>
          </div>
        </div>
      </div>

      {/* HIDDEN PRINT-ONLY CONTAINER (This gets printed, stacked together with clean page breaks) */}
      <div className="hidden print:block bg-white select-text">
        <PdfCoverPage project={project} />
        <PdfSchemePage project={project} />
        <PdfAreaTablePage project={project} />
        <PdfRightsHolderSummaryPage project={project} />
        <PdfWrittenSharePage project={project} />
        <PdfSignaturePage project={project} pageNumber={6} />
      </div>
    </>
  );
};
