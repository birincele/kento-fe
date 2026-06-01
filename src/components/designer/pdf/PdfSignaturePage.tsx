import React from 'react';
import { Project } from '../../../types/project';
import { PdfHeader } from './PdfHeader';
import { PdfFooter } from './PdfFooter';
import { AlertTriangle, FileText } from 'lucide-react';

interface PdfSignaturePageProps {
  project: Project;
  pageNumber: number;
}

export const PdfSignaturePage: React.FC<PdfSignaturePageProps> = ({ project, pageNumber }) => {
  return (
    <div className="pdf-page flex flex-col justify-between bg-white text-slate-900 select-text p-[16mm] min-h-[297mm] w-[210mm] box-border">
      <PdfHeader project={project} title="Notlar ve İmza Alanı" />

      <div className="flex-1 flex flex-col justify-between py-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">
            Yasal Açıklamalar ve Notlar
          </h3>

          {/* Legal notes list */}
          <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 mb-6 space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-200 pb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Önemli Bilgilendirme Notları
            </h4>
            <ul className="list-disc pl-5 text-xs text-slate-700 space-y-3 font-sans">
              <li>
                <strong>Teklif ve Fizibilite:</strong> Bu çalışma teklif ve ön fizibilite amaçlı şematik bir çalışmadır. Resmî bir ruhsat veya tapu taahhüdü niteliği taşımaz.
              </li>
              <li>
                <strong>Nihai Alan Kesinleşmesi:</strong> Nihai alanlar; imar durumu, mimari proje, kot kesit, yapı ruhsatı ve resmi kurum onayları sonrası kesinleşir.
              </li>
              <li>
                <strong>İmar Durumu ve Kısıtlar:</strong> Belediyeden alınacak en güncel imar çapı, yola/yeşil alana terkler, çekme mesafeleri ve zemin etüt raporu doğrultusunda projenin nihai oturumu, kat yükseklikleri veya kat adedi değişkenlik gösterebilir.
              </li>
              <li>
                <strong>Hak Sahipleri Paylaşımı:</strong> Hak sahiplerine tahsis edilecek bağımsız bölümlerin kat, cephe ve m² dağılımı mimari proje onayından sonra resmî kat irtifakı listesine bağlanacaktır.
              </li>
            </ul>
          </div>
        </div>

        {/* Signatures Block */}
        <div className="border-t border-slate-200 pt-8 mt-auto">
          <div className="flex items-center gap-2 mb-8 text-slate-650 justify-center">
            <FileText className="w-5 h-5 text-amber-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider">TARAFLAR ARASI PROTOKOL / İMZA ALANLARI</span>
          </div>

          <div className="grid grid-cols-2 gap-12">
            {/* Contractor */}
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-14">
                TEKLİF SUNAN MÜTEAHHİT FİRMA
              </span>
              <div className="w-48 border-b border-slate-400 mx-auto" />
              <span className="text-xs font-bold text-slate-900 block mt-3">
                {project.contractorCompany}
              </span>
              <span className="text-[9px] text-slate-400 uppercase tracking-wide block mt-1">Yetkili İmza / Kaşe</span>
            </div>

            {/* Representative */}
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-14">
                ARSA SAHİPLERİ / TEMSİLCİ
              </span>
              <div className="w-48 border-b border-slate-400 mx-auto" />
              <span className="text-xs font-bold text-slate-900 block mt-3">
                Ad Soyad / Temsilci
              </span>
              <span className="text-[9px] text-slate-400 uppercase tracking-wide block mt-1">İmza</span>
            </div>
          </div>

          {/* Date field */}
          <div className="text-center mt-10 text-[10px] font-bold text-slate-450 uppercase tracking-wider">
            Protokol Tarihi: ____ / ____ / 2026
          </div>
        </div>
      </div>

      <PdfFooter pageNumber={pageNumber} />
    </div>
  );
};
