import React from 'react';
import { BuildingElement, Owner } from '../../types/project';
import {
  getElementIcon,
  getElementLabel,
  getElementVisualStyle,
  getFacadeLabel,
} from '../../utils/elementVisuals';
import { ArrowLeft, ArrowRight, Edit3, Trash2 } from 'lucide-react';

interface BuildingElementVisualProps {
  element: BuildingElement;
  owner?: Owner;
  isSelected: boolean;
  onSelect: () => void;
  isPdfPreview?: boolean;
  floorTotalArea?: number;
  onDelete?: (e: React.MouseEvent) => void;
  
  
  // Reorder / Edit props
  onMoveLeft?: (e: React.MouseEvent) => void;
  onMoveRight?: (e: React.MouseEvent) => void;
  canMoveLeft?: boolean;
  canMoveRight?: boolean;
}

const COMMON_AREA_TYPES = new Set(['stairs', 'parking', 'elevator', 'shelter', 'technical']);

export const BuildingElementVisual: React.FC<BuildingElementVisualProps> = ({
  element,
  owner,
  isSelected,
  onSelect,
  isPdfPreview = false,
  floorTotalArea,
  onMoveLeft,
  onMoveRight,
  canMoveLeft = false,
  canMoveRight = false,
  onDelete,
}) => {
  const Icon = getElementIcon(element.type);
  const visualStyle = getElementVisualStyle(element.type);
  const isCommonArea = COMMON_AREA_TYPES.has(element.type);
  const typeLabel = getElementLabel(element.type);
  const facadeLabel = getFacadeLabel(element.facade);

  // Extract first letter of owner for badge
  const ownerInitial = owner?.name ? owner.name.charAt(0).toUpperCase() : '?';
  const percent = floorTotalArea ? ((element.grossM2 / floorTotalArea) * 100).toFixed(1) : '100';

  const tooltipText = [
    `${element.name} - ${typeLabel}`,
    `Brüt: ${element.grossM2} m²`,
    floorTotalArea ? `Kat içi oran: %${percent}` : null,
    owner && !isCommonArea ? `Hak sahibi: ${owner.name}` : null
  ].filter(Boolean).join('\n');

  return (
    <div
      title={tooltipText}
      onClick={!isPdfPreview ? onSelect : undefined}
      className={`w-full h-full rounded py-1 px-1.5 flex flex-col justify-between border select-none transition-all relative group overflow-hidden ${
        isPdfPreview ? '' : isSelected
          ? 'ring-1.5 ring-brand-navy-800 border-transparent shadow-sm'
          : 'hover:shadow-sm cursor-pointer'
      } ${visualStyle.bgClass} ${visualStyle.patternClass} ${visualStyle.borderClass} ${!isPdfPreview && !isSelected && 'hover:brightness-[0.98]'}`}
      style={{
        borderTopWidth: isCommonArea ? '1px' : '3px',
        borderTopColor: !isCommonArea && owner ? owner.color : undefined,
        minWidth: 0,
      }}
    >
      {/* Top Row: Icon, Name, Rights Holder Badge */}
      <div className="flex justify-between items-start gap-0.5">
        <div className="flex items-center gap-0.5 min-w-0 w-full justify-center">
          <Icon className={`w-3 h-3 text-brand-navy-600 shrink-0 opacity-80 stroke-[1.75] ${isCommonArea ? 'w-4 h-4 mx-auto' : ''}`} />
          {!isCommonArea && (
            <span
              className="text-[8.5px] font-bold text-brand-navy-950 leading-none tracking-tight truncate"
            >
              {element.name}
            </span>
          )}
        </div>
        {!isCommonArea && owner && (
          <div
            className="w-3.5 h-3.5 rounded-sm shrink-0 flex items-center justify-center text-[7.5px] font-bold text-white shadow-sm"
            style={{ backgroundColor: owner.color }}
          >
            {ownerInitial}
          </div>
        )}
      </div>

      {/* Middle Row: Type Label and Facade */}
      <div className="flex flex-col gap-0 mt-auto mb-0.5">
        {!isCommonArea && (
          <span className="text-[8px] font-semibold text-brand-navy-700 opacity-90 truncate leading-tight">
            {typeLabel}
          </span>
        )}
        {facadeLabel && !isCommonArea && (
          <span className="text-[7px] text-brand-navy-500 uppercase tracking-wider truncate leading-tight">
            {facadeLabel}
          </span>
        )}
      </div>

      {/* Bottom Row: Area and Balcony */}
      <div className="flex items-center gap-1 flex-wrap shrink-0">
        <span className="text-[8px] font-bold text-brand-navy-800 bg-white/70 px-1 py-[1px] rounded-sm shrink-0 border border-brand-navy-100/50 leading-none shadow-sm">
          {element.grossM2} m²
        </span>
        {element.roomLayout && !isCommonArea && (
          <span className="text-[7.5px] font-semibold text-brand-navy-600 bg-white/50 px-1 py-[1px] rounded-sm border border-brand-navy-100/30 shrink-0 leading-none">
            {element.roomLayout}
          </span>
        )}
        {element.hasBalcony && !isCommonArea && (
          <span className="text-[7px] font-bold text-brand-gold-700 bg-brand-gold-50/80 px-1 py-[1px] rounded-sm border border-brand-gold-200/50 shrink-0 leading-none uppercase tracking-wide">
            BALKON
          </span>
        )}
      </div>

      {/* Reordering Controls & Edit overlay on Hover (Only if not PDF preview) */}
      {!isPdfPreview && (
        <div className="absolute inset-0 bg-brand-navy-950/10 backdrop-blur-[1px] hidden group-hover:flex items-center justify-center gap-1.5 z-10">
          {canMoveLeft && (
            <button
              onClick={(e) => { e.stopPropagation(); onMoveLeft?.(e); }}
              className="p-0.5 bg-white text-brand-navy-800 rounded border border-brand-sand-200 shadow-sm hover:bg-brand-sand-50"
              title="Sola Taşı"
            >
              <ArrowLeft className="w-3 h-3 stroke-[1.75]" />
            </button>
          )}
          <div className="p-1 bg-brand-navy-950 text-white rounded shadow-sm flex items-center gap-1 px-2 cursor-pointer">
            <Edit3 className="w-3 h-3 stroke-[1.75]" />
            <span className="text-[9px] font-medium">Düzenle</span>
          </div>
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(e); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-1 bg-white hover:bg-red-50 text-red-500 hover:text-red-700 rounded border border-brand-sand-200 shadow-sm hover:border-red-200 transition-colors"
              title="Kaldır"
            >
              <Trash2 className="w-3 h-3 stroke-[2]" />
            </button>
          )}
          {canMoveRight && (
            <button
              onClick={(e) => { e.stopPropagation(); onMoveRight?.(e); }}
              className="p-0.5 bg-white text-brand-navy-800 rounded border border-brand-sand-200 shadow-sm hover:bg-brand-sand-50"
              title="Sağa Taşı"
            >
              <ArrowRight className="w-3 h-3 stroke-[1.75]" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
