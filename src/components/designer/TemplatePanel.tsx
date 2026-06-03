import React from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { Layout, Home, Compass, Layers, Building, Store, Landmark, ArrowUpCircle } from 'lucide-react';

interface TemplateOption {
  key: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TEMPLATES: TemplateOption[] = [
  {
    key: 'one-per-floor',
    title: 'Her Katta Tek Daire',
    description: 'Her katta geniş tek daire ve yangın/ana merdiven çözümü.',
    icon: Home,
  },
  {
    key: 'two-per-floor',
    title: 'Her Katta Çift Daire',
    description: 'Katta simetrik yerleşimli çift daire ve asansör/merdiven holü.',
    icon: Compass,
  },
  {
    key: 'three-per-floor',
    title: 'Her Katta Üç Daire',
    description: 'Zemin + normal katlarda üçer daireli kompakt yapı şablonu.',
    icon: Layers,
  },
  {
    key: 'four-per-floor',
    title: 'Her Katta Dört Daire',
    description: 'Dört cephede kompakt 1+1 / 2+1 daire yerleşimleri.',
    icon: Layout,
  },
  {
    key: 'parking-zemin-daire',
    title: 'Otopark + Zemin + Daire',
    description: 'Bodrumda otopark, zeminde dükkan, üst katlarda daireler.',
    icon: Building,
  },
  {
    key: 'shop-above-daire',
    title: 'Dükkan Üstü Daire',
    description: 'Zemin katta cadde üstü dükkanlar, üst katlarda konutlar.',
    icon: Store,
  },
  {
    key: 'bodrum-zemin-daire',
    title: 'Bodrum + Zemin + Daire',
    description: 'Bodrum depo/sığınak, zeminde ofisler, üst katlarda konutlar.',
    icon: Landmark,
  },
  {
    key: 'duplex-roof',
    title: 'Dubleks Çatı Katlı Daire',
    description: 'Normal katlarda daireler, en üstte çatı dubleksi ve geniş teras.',
    icon: ArrowUpCircle,
  },
];

export const TemplatePanel: React.FC = () => {
  const { applyTemplate, project } = useOfferDesignerStore();

  if (!project) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {TEMPLATES.map((tpl) => {
        const Icon = tpl.icon;
        return (
          <button
            key={tpl.key}
            onClick={() => applyTemplate(tpl.key)}
            className="w-full flex items-start gap-3 p-3 bg-white hover:bg-brand-sand-50 border border-brand-sand-200 hover:border-brand-navy-200 rounded-xl text-left transition-all duration-200 shadow-sm hover:shadow-premium group"
          >
            <div className="p-2 bg-brand-sand-100 group-hover:bg-brand-navy-50 rounded-lg text-brand-navy-800 transition-colors mt-0.5">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-brand-navy-950 font-display transition-colors group-hover:text-brand-navy-800">
                {tpl.title}
              </h4>
              <p className="text-[10px] text-brand-navy-500 mt-1 leading-normal">
                {tpl.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
