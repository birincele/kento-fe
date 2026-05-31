import React, { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { ElementType } from '../../types/project';
import {
  Building,
  Store,
  Briefcase,
  Layers,
  Package,
  Users,
  ChevronDown,
  ChevronRight,
  Car,
} from 'lucide-react';
import { getDefaultAreaByElementType } from '../../utils/elementFactory';

// Import Custom Architectural Icons
import { StairIcon } from '../icons/architectural/StairIcon';
import { ElevatorIcon } from '../icons/architectural/ElevatorIcon';
import { ParkingIcon } from '../icons/architectural/ParkingIcon';
import { ShelterIcon } from '../icons/architectural/ShelterIcon';
import { TechnicalRoomIcon } from '../icons/architectural/TechnicalRoomIcon';
import { HallwayIcon } from '../icons/architectural/HallwayIcon';
import { BalconyIcon } from '../icons/architectural/BalconyIcon';
import { TerraceIcon } from '../icons/architectural/TerraceIcon';

interface PaletteItem {
  type: ElementType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
}

const INDEPENDENT_ELEMENTS: PaletteItem[] = [
  { type: 'apartment', label: 'Daire',       icon: Building,      colorClass: 'bg-orange-50/70 text-orange-800 border-orange-200 hover:border-orange-400 hover:bg-orange-50' },
  { type: 'shop',      label: 'Dükkan',      icon: Store,         colorClass: 'bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50' },
  { type: 'office',    label: 'Ofis',        icon: Briefcase,     colorClass: 'bg-blue-50/70 text-blue-800 border-blue-200 hover:border-blue-400 hover:bg-blue-50' },
  { type: 'duplex',    label: 'Dubleks',     icon: Layers,        colorClass: 'bg-amber-50/70 text-amber-800 border-amber-200 hover:border-amber-400 hover:bg-amber-50' },
  { type: 'terrace',   label: 'Teras',       icon: TerraceIcon,   colorClass: 'bg-sky-50/70 text-sky-800 border-sky-200 hover:border-sky-400 hover:bg-sky-50' },
  { type: 'balcony',   label: 'Balkon',      icon: BalconyIcon,   colorClass: 'bg-orange-50/40 text-orange-700 border-orange-200 hover:border-orange-350 hover:bg-orange-50' },
  { type: 'warehouse', label: 'Depo',        icon: Package,       colorClass: 'bg-neutral-50/70 text-neutral-700 border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50' },
];

const COMMON_ELEMENTS: PaletteItem[] = [
  { type: 'stairs',    label: 'Merdiven',    icon: StairIcon,     colorClass: 'bg-gray-50/80 text-gray-600 border-gray-200 hover:border-gray-400 hover:bg-gray-50' },
  { type: 'elevator',  label: 'Asansör',     icon: ElevatorIcon,  colorClass: 'bg-gray-50/80 text-gray-600 border-gray-200 hover:border-gray-400 hover:bg-gray-50' },
  { type: 'parking',   label: 'Otopark',     icon: ParkingIcon,   colorClass: 'bg-slate-50/80 text-slate-600 border-slate-200 hover:border-slate-400 hover:bg-slate-50' },
  { type: 'shelter',   label: 'Sığınak',     icon: ShelterIcon,   colorClass: 'bg-stone-50/80 text-stone-600 border-stone-200 hover:border-stone-400 hover:bg-stone-50' },
  { type: 'hallway',   label: 'Kat Holü',    icon: HallwayIcon,   colorClass: 'bg-slate-50/80 text-slate-600 border-slate-200 hover:border-slate-400 hover:bg-slate-50' },
  { type: 'technical', label: 'Teknik Alan', icon: TechnicalRoomIcon, colorClass: 'bg-zinc-50/80 text-zinc-600 border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50' },
  { type: 'common',    label: 'Ortak Alan',  icon: Users,         colorClass: 'bg-violet-50/80 text-violet-750 border-violet-200 hover:border-violet-400 hover:bg-violet-50' },
];

const DraggableItem: React.FC<{ item: PaletteItem; onClickAdd: (type: ElementType) => void }> = ({ item, onClickAdd }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-item-${item.type}`,
    data: {
      type: item.type,
      fromPalette: true,
    },
  });

  const Icon = item.icon;
  const approxM2 = getDefaultAreaByElementType(item.type);

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 999,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between px-2 py-1.5 rounded-xl border text-[11px] font-semibold cursor-grab active:cursor-grabbing transition-all duration-200 ${
        item.colorClass
      } ${isDragging ? 'opacity-40 scale-95' : 'hover:shadow-sm hover:-translate-y-0.5'}`}
    >
      {/* Drag handle area */}
      <div
        className="flex items-center gap-1.5 flex-1 min-w-0"
        {...listeners}
        {...attributes}
      >
        <Icon className="w-3.5 h-3.5 shrink-0 stroke-[1.75]" />
        <span className="tracking-tight truncate">{item.label}</span>
      </div>

      {/* Approx m² + quick add button */}
      <div className="flex items-center gap-1 ml-1.5 shrink-0 select-none">
        <span className="text-[8px] opacity-60 font-medium">~{approxM2}m²</span>
        <button
          onClick={(e) => { e.stopPropagation(); onClickAdd(item.type); }}
          title={`${item.label} ekle`}
          className="w-4 h-4 flex items-center justify-center rounded bg-black/5 hover:bg-black/15 text-current font-bold text-xs leading-none transition-colors"
        >
          +
        </button>
      </div>
    </div>
  );
};

export const ElementPalette: React.FC<{ 
  targetFloorId?: string;
  onAddElement?: (type: ElementType, floorId?: string) => void; 
}> = ({ targetFloorId, onAddElement }) => {
  const [independentOpen, setIndependentOpen] = useState(true);
  const [commonOpen, setCommonOpen] = useState(true);

  const handleAdd = (type: ElementType) => {
    if (onAddElement) {
      onAddElement(type, targetFloorId);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_4px_rgba(15,23,42,0.025)] p-4 flex flex-col gap-3">
      <div>
        <h3 className="text-[11px] font-bold font-display text-brand-navy-950 uppercase tracking-wider select-none">
          Bina Elemanları
        </h3>
        <p className="text-[10px] text-brand-navy-400 mt-1 leading-relaxed select-none">
          Katın üzerine <strong>sürükleyin</strong> veya <strong>+</strong> ile ekleyin.
        </p>
      </div>

      {/* Bağımsız Bölümler */}
      <div>
        <button
          onClick={() => setIndependentOpen(!independentOpen)}
          className="flex items-center justify-between w-full text-[9px] font-bold text-brand-navy-450 uppercase tracking-wider select-none mb-2 hover:text-brand-navy-700 transition-colors"
        >
          <span>Bağımsız Bölümler</span>
          {independentOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        {independentOpen && (
          <div className="flex flex-col gap-1.5">
            {INDEPENDENT_ELEMENTS.map((item) => (
              <DraggableItem key={item.type} item={item} onClickAdd={handleAdd} />
            ))}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-brand-sand-200/60" />

      {/* Ortak / Teknik Alanlar */}
      <div>
        <button
          onClick={() => setCommonOpen(!commonOpen)}
          className="flex items-center justify-between w-full text-[9px] font-bold text-brand-navy-450 uppercase tracking-wider select-none mb-2 hover:text-brand-navy-700 transition-colors"
        >
          <span>Ortak / Teknik Alanlar</span>
          {commonOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        {commonOpen && (
          <div className="flex flex-col gap-1.5">
            {COMMON_ELEMENTS.map((item) => (
              <DraggableItem key={item.type} item={item} onClickAdd={handleAdd} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
