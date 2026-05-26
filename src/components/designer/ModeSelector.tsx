import React from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { LayoutGrid, Sparkles } from 'lucide-react';

export const ModeSelector: React.FC = () => {
  const { designMode, setDesignMode } = useOfferDesignerStore();

  return (
    <div className="flex bg-brand-sand-100 p-1 rounded-xl mb-6 max-w-md mx-auto border border-brand-sand-200">
      <button
        onClick={() => setDesignMode('template')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
          designMode === 'template'
            ? 'bg-white text-brand-navy-950 shadow-sm'
            : 'text-brand-navy-500 hover:text-brand-navy-800'
        }`}
      >
        <LayoutGrid className="w-4 h-4" />
        Hazır Şablon ile Tasarla
      </button>
      <button
        onClick={() => setDesignMode('freeform')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
          designMode === 'freeform'
            ? 'bg-white text-brand-navy-950 shadow-sm'
            : 'text-brand-navy-500 hover:text-brand-navy-800'
        }`}
      >
        <Sparkles className="w-4 h-4" />
        Serbest Tasarım Sihirbazı
      </button>
    </div>
  );
};
