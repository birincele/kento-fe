import React from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { 
  calculateTotalConstructionArea, 
  calculateTotalSectionsCount, 
  calculateOfferShares 
} from '../../utils/calculations';
import { Building2, Percent, Map, Layers, Landmark, ShieldCheck } from 'lucide-react';

export const KpiCards: React.FC = () => {
  const { project } = useOfferDesignerStore();

  if (!project) return null;

  const totalArea = calculateTotalConstructionArea(project.floors);
  const sectionCount = calculateTotalSectionsCount(project.floors);
  const actualShares = calculateOfferShares(project.owners, project.floors);
  
  // Find active offer target ratios
  const activeOffer = project.offers.find((o) => o.id === project.activeOfferId) || project.offers[0];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 mb-5 no-print">
      {/* 1. Toplam İnşaat Alanı */}
      <div className="bg-white p-3 rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_3px_rgba(15,23,42,0.015)] hover:shadow-premium hover:border-brand-sand-200 transition-all duration-300 ease-out hover:-translate-y-0.5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[9px] font-bold text-brand-navy-450 uppercase tracking-widest select-none">Top. İnşaat Alanı</span>
          <div className="w-6 h-6 flex items-center justify-center bg-brand-navy-50/50 rounded-lg text-brand-navy-600 shrink-0">
            <Building2 className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline">
          <span className="text-lg md:text-xl font-bold font-display text-brand-navy-950">{totalArea}</span>
          <span className="text-[10px] ml-0.5 font-medium text-brand-navy-400">m²</span>
        </div>
        <p className="text-[9px] text-brand-navy-400/80 mt-0.5 truncate select-none">Brüt tüm katlar toplamı</p>
      </div>

      {/* 2. Müteahhit Payı */}
      <div className="bg-white p-3 rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_3px_rgba(15,23,42,0.015)] hover:shadow-premium hover:border-brand-sand-200 transition-all duration-300 ease-out hover:-translate-y-0.5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[9px] font-bold text-brand-navy-450 uppercase tracking-widest select-none">Müteahhit Payı</span>
          <div className="w-6 h-6 flex items-center justify-center bg-blue-50/30 rounded-lg text-blue-600/90 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline">
          <span className="text-lg md:text-xl font-bold font-display text-brand-navy-950">%{actualShares.contractorShare}</span>
        </div>
        <p className="text-[9px] text-brand-navy-400/80 mt-0.5 truncate select-none">
          Fiili: {Math.round(totalArea * (actualShares.contractorShare / 100))} m²
        </p>
      </div>

      {/* 3. Arsa Sahibi Payı */}
      <div className="bg-white p-3 rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_3px_rgba(15,23,42,0.015)] hover:shadow-premium hover:border-brand-sand-200 transition-all duration-300 ease-out hover:-translate-y-0.5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[9px] font-bold text-brand-navy-450 uppercase tracking-widest select-none">Arsa Sahibi Payı</span>
          <div className="w-6 h-6 flex items-center justify-center bg-amber-50/30 rounded-lg text-amber-600/90 shrink-0">
            <Landmark className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline">
          <span className="text-lg md:text-xl font-bold font-display text-brand-navy-950">%{actualShares.landownerShare}</span>
        </div>
        <p className="text-[9px] text-brand-navy-400/80 mt-0.5 truncate select-none">
          Fiili: {Math.round(totalArea * (actualShares.landownerShare / 100))} m²
        </p>
      </div>

      {/* 4. Bölüm Sayısı */}
      <div className="bg-white p-3 rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_3px_rgba(15,23,42,0.015)] hover:shadow-premium hover:border-brand-sand-200 transition-all duration-300 ease-out hover:-translate-y-0.5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[9px] font-bold text-brand-navy-450 uppercase tracking-widest select-none">Bölüm Sayısı</span>
          <div className="w-6 h-6 flex items-center justify-center bg-brand-navy-50/50 rounded-lg text-brand-navy-600 shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline">
          <span className="text-lg md:text-xl font-bold font-display text-brand-navy-950">{sectionCount}</span>
          <span className="text-[10px] ml-0.5 font-medium text-brand-navy-400">Adet</span>
        </div>
        <p className="text-[9px] text-brand-navy-400/80 mt-0.5 truncate select-none">Bağımsız ve ortak alanlar</p>
      </div>

      {/* 5. Teklif Oranı */}
      <div className="bg-white p-3 rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_3px_rgba(15,23,42,0.015)] hover:shadow-premium hover:border-brand-sand-200 transition-all duration-300 ease-out hover:-translate-y-0.5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[9px] font-bold text-brand-navy-450 uppercase tracking-widest select-none">Teklif Oranı</span>
          <div className="w-6 h-6 flex items-center justify-center bg-purple-50/30 rounded-lg text-purple-600/90 shrink-0">
            <Percent className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline">
          <span className="text-[13px] md:text-[14px] font-bold font-display text-brand-navy-950 truncate">
            {activeOffer ? `%${activeOffer.contractorSharePercent} / %${activeOffer.landOwnerSharePercent}` : '-'}
          </span>
        </div>
        <p className="text-[9px] text-brand-navy-400/80 mt-0.5 truncate select-none">Teklif hedef paylaşımı</p>
      </div>

      {/* 6. Arsa Alanı */}
      <div className="bg-white p-3 rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_3px_rgba(15,23,42,0.015)] hover:shadow-premium hover:border-brand-sand-200 transition-all duration-300 ease-out hover:-translate-y-0.5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[9px] font-bold text-brand-navy-450 uppercase tracking-widest select-none">Arsa Alanı</span>
          <div className="w-6 h-6 flex items-center justify-center bg-emerald-50/30 rounded-lg text-emerald-600/90 shrink-0">
            <Map className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline">
          <span className="text-lg md:text-xl font-bold font-display text-brand-navy-950">{project.landArea}</span>
          <span className="text-[10px] ml-0.5 font-medium text-brand-navy-400">m²</span>
        </div>
        <p className="text-[9px] text-brand-navy-400/80 mt-0.5 truncate select-none">Tapu tescil alanı</p>
      </div>
    </div>
  );
};
