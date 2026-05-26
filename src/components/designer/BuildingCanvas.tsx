import React, { useState } from 'react';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { Floor, BuildingElement, Owner } from '../../types/project';
import { getFloorTotalGrossArea, normalizeElementWidths } from '../../utils/calculations';
import { Plus, Trash2, ArrowLeft, ArrowRight, Edit3, ChevronUp, ChevronDown } from 'lucide-react';
import { ElementType } from '../../types/project';
import { BuildingElementVisual } from './BuildingElementVisual';
import { getElementIcon, getElementLabel } from '../../utils/elementVisuals';

const formatKot = (val: number): string => {
  if (Math.abs(val) < 0.001) return '±0.00';
  return (val > 0 ? '+' : '') + val.toFixed(2);
};

// No longer needed — icons provided by elementVisuals.ts
const COMMON_AREA_TYPES = new Set<ElementType>(['stairs', 'parking', 'elevator', 'shelter', 'technical']);

const QUICK_ADD_ITEMS: { type: ElementType; label: string }[] = [
  { type: 'apartment', label: 'Daire' },
  { type: 'shop',      label: 'Dükkan' },
  { type: 'office',    label: 'Ofis' },
  { type: 'duplex',    label: 'Dubleks' },
  { type: 'stairs',    label: 'Merdiven' },
  { type: 'elevator',  label: 'Asansör' },
  { type: 'parking',   label: 'Otopark' },
  { type: 'shelter',   label: 'Sığınak' },
  { type: 'technical', label: 'Teknik' },
];

interface DraggableElementWrapperProps {
  el: BuildingElement;
  floorId: string;
  elWidth: number;
  y: number;
  elX: number;
  height: number;
  owner?: Owner;
  isSelected: boolean;
  idx: number;
  elementsLength: number;
  floorTotal: number;
  handleMove: (index: number, direction: 'left' | 'right', e: React.MouseEvent) => void;
  selectElement: (element: BuildingElement | null, floorId: string | null) => void;
  deleteElement: (floorId: string, elementId: string) => void;
}

const DraggableElementWrapper: React.FC<DraggableElementWrapperProps> = ({
  el,
  floorId,
  elWidth,
  y,
  elX,
  height,
  owner,
  isSelected,
  idx,
  elementsLength,
  floorTotal,
  handleMove,
  selectElement,
  deleteElement,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: el.id,
    data: {
      elementId: el.id,
      fromFloorId: floorId,
      element: el,
    }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 50,
  } : undefined;

  return (
    <g ref={setNodeRef} style={style}>
      {idx > 0 && !transform && (
        <line
          x1={elX}
          y1={y}
          x2={elX}
          y2={y + height}
          stroke="#cbd5e1"
          strokeWidth="0.75"
          strokeDasharray="3,3"
        />
      )}
      <foreignObject 
        x={transform ? 0 : elX + 2} 
        y={transform ? 0 : y + 2} 
        width={elWidth - 4} 
        height={height - 4}
      >
        <div 
          className={`w-full h-full ${isDragging ? 'opacity-30' : ''}`}
          {...listeners}
          {...attributes}
        >
          <BuildingElementVisual
            element={el}
            owner={owner}
            isSelected={isSelected}
            onSelect={() => selectElement(el, floorId)}
            canMoveLeft={idx > 0}
            canMoveRight={idx < elementsLength - 1}
            onMoveLeft={(e) => handleMove(idx, 'left', e)}
            onMoveRight={(e) => handleMove(idx, 'right', e)}
            floorTotalArea={floorTotal}
            onDelete={(e) => {
              e.stopPropagation();
              deleteElement(floorId, el.id);
            }}
          />
        </div>
      </foreignObject>
    </g>
  );
};

interface FloorRowProps {
  floor: Floor;
  maxLevel: number;
  y: number;
  width: number;
  height: number;
  bottomKot: number;
  onOpenQuickAdd: (floorId: string, x: number, y: number) => void;
}

const FloorRow: React.FC<FloorRowProps> = ({ floor, y, width, height, bottomKot, onOpenQuickAdd }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: floor.id,
    data: {
      floorId: floor.id,
      isFloor: true
    }
  });

  const { selectedElement, selectElement, reorderElements, removeFloor, moveFloor, addElementToFloor, deleteElement, project, updateFloorHeight } = useOfferDesignerStore();

  const floors = project?.floors || [];
  const floorIndex = floors.findIndex((f) => f.id === floor.id);
  const isTop = floorIndex === 0;
  const isBottom = floorIndex === floors.length - 1;

  const elements = floor.elements;
  const elWidths = normalizeElementWidths(elements, width, 80);
  const buildingLeft = 95;
  let currentX = buildingLeft;
  const floorTotal = getFloorTotalGrossArea(floor);

  const handleMove = (index: number, direction: 'left' | 'right', e: React.MouseEvent) => {
    e.stopPropagation();
    if (direction === 'left' && index > 0) {
      const newElements = [...elements];
      const temp = newElements[index];
      newElements[index] = newElements[index - 1];
      newElements[index - 1] = temp;
      reorderElements(floor.id, newElements);
    } else if (direction === 'right' && index < elements.length - 1) {
      const newElements = [...elements];
      const temp = newElements[index];
      newElements[index] = newElements[index + 1];
      newElements[index + 1] = temp;
      reorderElements(floor.id, newElements);
    }
  };

  const LABEL_WIDTH = 110;

  return (
    <g>
      {/* Floor Frame Background - Highly architectural slab design */}
      <rect
        ref={setNodeRef}
        x={buildingLeft}
        y={y}
        width={width}
        height={height}
        fill={isOver ? 'rgba(109, 40, 217, 0.06)' : floor.isBasement ? '#f8fafc' : '#ffffff'}
        stroke={isOver ? '#7c3aed' : '#cbd5e1'}
        strokeWidth={isOver ? '2' : '1'}
        className="transition-all duration-200"
      />

      {/* Decorative Slab joint line at bottom to represent real structural floors */}
      <line
        x1={buildingLeft}
        y1={y + height}
        x2={buildingLeft + width}
        y2={y + height}
        stroke="#94a3b8"
        strokeWidth="1.5"
      />

      {/* Level elevation marker symbol (Architectural CAD Style) */}
      <g transform={`translate(${buildingLeft - 18}, ${y + height})`} className="opacity-60 select-none">
        <polygon points="0,0 -4,-5 4,-5" fill="#475569" />
        <line x1="-8" y1="-5" x2="8" y2="-5" stroke="#475569" strokeWidth="0.75" />
        <text x="12" y="-2" fontSize="7" fontWeight="bold" className="fill-brand-navy-950 font-display">
          {formatKot(bottomKot)}m
        </text>
      </g>

      {/* Roof level elevation marker symbol (drawn only for the top floor) */}
      {isTop && (
        <g transform={`translate(${buildingLeft - 18}, ${y})`} className="opacity-60 select-none">
          <polygon points="0,0 -4,-5 4,-5" fill="#475569" />
          <line x1="-8" y1="-5" x2="8" y2="-5" stroke="#475569" strokeWidth="0.75" />
          <text x="12" y="-2" fontSize="7" fontWeight="bold" className="fill-brand-navy-950 font-display">
            {formatKot(bottomKot + floor.heightMeter)}m
          </text>
        </g>
      )}

      {/* Right-side Floor Label — placed OUTSIDE the building frame to avoid overlap */}
      <foreignObject x={buildingLeft + width + 8} y={y} width={LABEL_WIDTH} height={height}>
        <div className="flex flex-col items-start justify-center pl-1 h-full gap-0.5 select-none">
          <span className="text-[9.5px] font-bold text-brand-navy-950 leading-none font-display uppercase tracking-wide">
            {floor.name}
          </span>
          <span className="text-[7.5px] font-bold text-brand-navy-450 uppercase">
            {floor.isBasement ? 'BODRUM KAT' : 'NORMAL KAT'} • {formatKot(bottomKot)} Kotu
          </span>
          <span className="text-[8px] font-semibold text-brand-navy-500">
            Yükseklik: {(floor.heightMeter ?? 3.0).toFixed(2)} m
          </span>
          <span className="text-[7.5px] font-bold text-brand-navy-500 bg-brand-sand-100 px-1 py-0.5 rounded mt-0.5">
            Toplam: {floorTotal} m²
          </span>
          <div className="flex items-center gap-1 mt-1 relative">
            {/* Quick Add Height input */}
            <div className="flex items-center gap-0.5 shrink-0">
              <span className="text-[7px] font-bold text-brand-navy-450 uppercase">H:</span>
              <input
                type="number"
                step="0.05"
                min="1.5"
                max="6.0"
                value={floor.heightMeter ?? 3.0}
                onChange={(e) => updateFloorHeight(floor.id, Number(e.target.value) || 3.0)}
                className="w-10 text-[8px] font-bold text-brand-navy-950 border border-brand-sand-300 rounded px-1 py-0.5 bg-white text-center focus:outline-none focus:ring-1 focus:ring-brand-navy-200"
              />
            </div>
            <div className="w-[1px] h-3.5 bg-brand-sand-200/80 mx-0.5" />
            
            {/* Quick Add menu */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onOpenQuickAdd(floor.id, buildingLeft + width + 8, y + 68);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="p-0.5 text-brand-navy-450 hover:text-violet-600 hover:bg-violet-50 rounded transition-colors"
                title="Bu kata hızlı eleman ekle"
              >
                <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
              </button>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); moveFloor(floor.id, 'up'); }}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={isTop}
              className="p-0.5 text-brand-navy-450 hover:text-brand-navy-950 hover:bg-brand-sand-100 rounded disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
              title="Katı Yukarı Taşı"
            >
              <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); moveFloor(floor.id, 'down'); }}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={isBottom}
              className="p-0.5 text-brand-navy-450 hover:text-brand-navy-950 hover:bg-brand-sand-100 rounded disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
              title="Katı Aşağı Taşı"
            >
              <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); removeFloor(floor.id); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-0.5 text-brand-navy-300 hover:text-red-600 rounded hover:bg-red-50/50 transition-colors w-fit"
              title="Katı Kaldır"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          </div>
        </div>
      </foreignObject>

      {/* Render Elements Inside Floor */}
      {elements.length === 0 ? (
        <foreignObject x={buildingLeft} y={y} width={width} height={height}>
          <div className={`w-full h-full flex flex-col items-center justify-center gap-2 rounded transition-all duration-200 ${
            isOver ? 'bg-violet-50/70 border-2 border-dashed border-violet-400' : 'border-2 border-dashed border-brand-sand-200'
          }`}>
            <span className="text-[10px] text-brand-navy-400/80 font-semibold italic select-none">
              {isOver ? '✓ Bu kata bırakın' : 'Bu kata eleman sürükleyin veya ekleyin'}
            </span>
            {!isOver && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onOpenQuickAdd(floor.id, buildingLeft + width / 2 - 60, y + height / 2 + 15);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-brand-navy-950 hover:bg-brand-navy-900 text-white text-[9px] font-bold transition-all hover:scale-105 active:scale-95 shadow-sm"
                >
                  <Plus className="w-3 h-3" /> Eleman Ekle
                </button>
              </div>
            )}
          </div>
        </foreignObject>
      ) : (
        elements.map((el, idx) => {
          const elWidth = elWidths[idx];
          const elX = currentX;
          currentX += elWidth;

          const owner = project?.owners.find((o) => o.id === el.ownerId) || project?.owners[0];
          const isSelected = selectedElement?.id === el.id;

          return (
            <DraggableElementWrapper
              key={el.id}
              el={el}
              floorId={floor.id}
              elWidth={elWidth}
              y={y}
              elX={elX}
              height={height}
              owner={owner}
              isSelected={isSelected}
              idx={idx}
              elementsLength={elements.length}
              floorTotal={floorTotal}
              handleMove={handleMove}
              selectElement={selectElement}
              deleteElement={deleteElement}
            />
          );
        })
      )}

      {/* Dynamic isOver Overlay (Requirement 3) */}
      {isOver && elements.length > 0 && (
        <foreignObject x={buildingLeft} y={y} width={width} height={height} className="pointer-events-none">
          <div className="w-full h-full bg-violet-600/10 backdrop-blur-[0.5px] border-2 border-dashed border-violet-500 rounded flex items-center justify-center">
            <span className="text-[10px] font-bold text-violet-700 bg-white/95 px-3 py-1 rounded-full shadow-lg border border-violet-100 flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-ping" />
              Buraya Bırakın
            </span>
          </div>
        </foreignObject>
      )}
    </g>
  );
};

export const BuildingCanvas: React.FC = () => {
  const { project, addFloor, addElementToFloor, updateGroundLine } = useOfferDesignerStore();
  const [activeQuickAdd, setActiveQuickAdd] = useState<{ floorId: string; x: number; y: number } | null>(null);
  
  // Zemin Kotu Customization States
  const [isEditingGroundLine, setIsEditingGroundLine] = useState(false);
  const [draggedPointId, setDraggedPointId] = useState<string | null>(null);
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);

  if (!project) return null;

  const floors = project.floors;
  const buildingWidth = 620;
  const buildingLeft = 95;
  const floorHeight = 86; // Kept for empty placeholder layout sizing
  const roofHeight = 70;
  const SCALE = 25; // pixels per meter

  // Default points if not present in project
  const defaultPoints = [
    { id: 'gp-start', xPercent: 0, yOffsetMeter: 0 },
    { id: 'gp-end', xPercent: 100, yOffsetMeter: 0 }
  ];
  const groundLinePoints = project.groundLine?.points || defaultPoints;

  // Calculate elevations for all floors
  const aboveGroundFloors = floors.filter(f => !f.isBasement && f.level >= 0).sort((a, b) => a.level - b.level);
  const basementFloors = floors.filter(f => f.isBasement).sort((a, b) => b.level - a.level);

  const bottomKots: Record<string, number> = {};
  const topKots: Record<string, number> = {};

  // Above ground
  let currentBottom = 0;
  aboveGroundFloors.forEach(f => {
    bottomKots[f.id] = currentBottom;
    topKots[f.id] = currentBottom + (f.heightMeter ?? 3.0);
    currentBottom = topKots[f.id];
  });

  // Basement
  let currentTop = 0;
  basementFloors.forEach(f => {
    topKots[f.id] = currentTop;
    bottomKots[f.id] = currentTop - (f.heightMeter ?? 3.2);
    currentTop = bottomKots[f.id];
  });

  // Dynamic visual layout calculations
  const totalAboveGroundHeight = aboveGroundFloors.reduce((sum, f) => sum + (f.heightMeter ?? 3.0) * SCALE, 0);
  const totalBasementHeight = basementFloors.reduce((sum, f) => sum + (f.heightMeter ?? 3.2) * SCALE, 0);

  const groundY = roofHeight + totalAboveGroundHeight;
  const canvasHeight = floors.length === 0
    ? roofHeight + 86 + 110
    : groundY + totalBasementHeight + 110;
  const canvasWidth = 840;
  
  const roofY = roofHeight;

  // Dragging Side-Effect
  React.useEffect(() => {
    if (!draggedPointId) return;

    const handleMouseMove = (e: MouseEvent) => {
      const svgEl = document.getElementById('building-designer-svg');
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const xMin = 20;
      const xMax = canvasWidth - 20;
      let newXPercent = ((mouseX - xMin) / (xMax - xMin)) * 100;
      newXPercent = Math.max(0, Math.min(100, newXPercent));
      
      const newYOffsetMeter = (groundY - mouseY) / SCALE;
      const roundedYOffset = Math.max(-4.0, Math.min(4.0, Number(newYOffsetMeter.toFixed(2))));
      
      const updated = groundLinePoints.map(p => {
        if (p.id !== draggedPointId) return p;
        const isBoundary = p.xPercent === 0 || p.xPercent === 100;
        return {
          ...p,
          xPercent: isBoundary ? p.xPercent : Math.round(newXPercent),
          yOffsetMeter: roundedYOffset
        };
      }).sort((a, b) => a.xPercent - b.xPercent);
      
      updateGroundLine(updated);
    };

    const handleMouseUp = () => {
      setDraggedPointId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggedPointId, groundLinePoints, groundY, SCALE, canvasWidth, updateGroundLine]);

  // Add Point midpoint algorithm
  const handleAddGroundPoint = () => {
    const nextId = `gp_${Math.random().toString(36).substring(2, 9)}`;
    const sorted = [...groundLinePoints].sort((a, b) => a.xPercent - b.xPercent);
    
    let maxGap = 0;
    let insertIndex = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      const gap = sorted[i+1].xPercent - sorted[i].xPercent;
      if (gap > maxGap) {
        maxGap = gap;
        insertIndex = i;
      }
    }
    
    const leftPt = sorted[insertIndex];
    const rightPt = sorted[insertIndex + 1];
    const newX = Math.round((leftPt.xPercent + rightPt.xPercent) / 2);
    const newY = Number(((leftPt.yOffsetMeter + rightPt.yOffsetMeter) / 2).toFixed(2));

    const newPoint = { id: nextId, xPercent: newX, yOffsetMeter: newY };
    const updated = [...groundLinePoints, newPoint].sort((a, b) => a.xPercent - b.xPercent);
    updateGroundLine(updated);
  };

  const handleResetGroundLine = () => {
    updateGroundLine([
      { id: `gp_${Math.random().toString(36).substring(2, 9)}`, xPercent: 0, yOffsetMeter: 0 },
      { id: `gp_${Math.random().toString(36).substring(2, 9)}`, xPercent: 100, yOffsetMeter: 0 }
    ]);
  };

  const handleDeleteGroundPoint = (id: string) => {
    const pt = groundLinePoints.find(p => p.id === id);
    if (!pt) return;
    if (pt.xPercent === 0 || pt.xPercent === 100) return;
    const updated = groundLinePoints.filter(p => p.id !== id);
    updateGroundLine(updated);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Canvas Header Toolbar */}
      <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 border-b border-brand-sand-100 pb-3">
        <div>
          <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-widest select-none">
            Şematik Bina Kesiti / Pafta A-101
          </h3>
          <p className="text-[10px] text-brand-navy-400 font-semibold mt-0.5 select-none">
            Katları sürükleyip taşıyın veya elemanları şablon üzerinden yönetin.
          </p>
        </div>
        
        {/* Sleek architectural toolbar */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-brand-sand-50/50 p-1 border border-brand-sand-200/80 rounded-xl gap-1 shrink-0 shadow-sm">
            <button
              onClick={() => addFloor(false)}
              className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-brand-sand-100 text-brand-navy-800 hover:text-brand-navy-950 rounded-lg text-[11px] font-semibold transition-all duration-200 border border-brand-sand-200/40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              Normal Kat Ekle
            </button>
            <button
              onClick={() => addFloor(true)}
              className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-brand-sand-100 text-brand-navy-800 hover:text-brand-navy-950 rounded-lg text-[11px] font-semibold transition-all duration-200 border border-brand-sand-200/40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              Bodrum Ekle
            </button>
          </div>
          
          <div className="flex bg-brand-sand-50/50 p-1 border border-brand-sand-200/80 rounded-xl gap-1 shrink-0 shadow-sm items-center">
            <button
              onClick={() => setIsEditingGroundLine(!isEditingGroundLine)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-semibold transition-all duration-200 border ${
                isEditingGroundLine
                  ? 'bg-violet-600 border-violet-600 text-white shadow-md'
                  : 'bg-white hover:bg-brand-sand-100 text-brand-navy-800 hover:text-brand-navy-950 border-brand-sand-200/40'
              }`}
            >
              {isEditingGroundLine ? 'Zemin Düzenlemeyi Kapat' : 'Zemin Kotunu Düzenle'}
            </button>
            {isEditingGroundLine && (
              <>
                <button
                  onClick={handleAddGroundPoint}
                  className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-brand-sand-100 text-brand-navy-800 border border-brand-sand-200/40 rounded-lg text-[11px] font-semibold transition-all"
                >
                  + Nokta Ekle
                </button>
                <button
                  onClick={handleResetGroundLine}
                  className="flex items-center gap-1 px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200/40 rounded-lg text-[11px] font-semibold transition-all"
                >
                  Sıfırla
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* SVG Canvas Outer Container */}
      <div className="w-full overflow-x-auto py-2 flex justify-center no-scrollbar scrollbar-none">
        <div className="relative">
          <svg
            id="building-designer-svg"
            width={canvasWidth}
            height={canvasHeight}
            viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
            className="bg-brand-sand-50/10 border border-brand-sand-200/70 rounded-2xl shrink-0 shadow-inner"
          >
            <defs>
              {/* Elegant grid blueprint pattern */}
              <pattern id="canvasGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(29, 47, 71, 0.02)" strokeWidth="0.5" />
                <circle cx="0" cy="0" r="0.65" fill="rgba(29, 47, 71, 0.08)" />
              </pattern>
              
              {/* Subtle B2B SaaS Pafta vignette overlay */}
              <radialGradient id="vignetteGrad" cx="50%" cy="50%" r="70%">
                <stop offset="60%" stopColor="rgba(255, 255, 255, 0)" />
                <stop offset="100%" stopColor="rgba(29, 47, 71, 0.015)" />
              </radialGradient>
              
              {/* Soft architectural linear gradient for roof */}
              <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="100%" stopColor="#e2e8f0" />
              </linearGradient>
            </defs>

            {/* Canvas backgrounds */}
            <rect width={canvasWidth} height={canvasHeight} fill="url(#canvasGrid)" />
            <rect width={canvasWidth} height={canvasHeight} fill="url(#vignetteGrad)" pointerEvents="none" />

            {/* Dynamic Grid Axes in background */}
            <g opacity="0.3">
              <line x1={buildingLeft} y1={25} x2={buildingLeft} y2={canvasHeight - 55} stroke="#1d2f47" strokeWidth="0.75" strokeDasharray="4,4" />
              <line x1={buildingLeft + buildingWidth} y1={25} x2={buildingLeft + buildingWidth} y2={canvasHeight - 55} stroke="#1d2f47" strokeWidth="0.75" strokeDasharray="4,4" />
              
              {/* Structural Axis Markers at the Top */}
              <circle cx={buildingLeft} cy={18} r="6.5" fill="#ffffff" stroke="#1d2f47" strokeWidth="0.75" />
              <text x={buildingLeft} y={20} textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#1d2f47" fontFamily="Outfit, Inter">A</text>
              
              <circle cx={buildingLeft + buildingWidth} cy={18} r="6.5" fill="#ffffff" stroke="#1d2f47" strokeWidth="0.75" />
              <text x={buildingLeft + buildingWidth} y={20} textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#1d2f47" fontFamily="Outfit, Inter">B</text>
            </g>

            {/* 1. ROOF (ÇATI) - Elevated architectural shape */}
            <g>
              <polygon
                points={`
                  ${buildingLeft - 4},${roofY}
                  ${buildingLeft + buildingWidth / 2},${roofY - 45}
                  ${buildingLeft + buildingWidth + 4},${roofY}
                `}
                fill="url(#roofGrad)"
                stroke="#64748b"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              
              {/* Fine architectural ridge decoration lines */}
              <line
                x1={buildingLeft + buildingWidth / 2}
                y1={roofY - 45}
                x2={buildingLeft + buildingWidth / 2}
                y2={roofY}
                stroke="#94a3b8"
                strokeWidth="0.75"
                strokeDasharray="3,3"
              />

              {/* Left and Right Roof Parapets */}
              <rect x={buildingLeft - 4} y={roofY - 6} width={5} height={6} fill="#64748b" rx="0.5" />
              <rect x={buildingLeft + buildingWidth - 1} y={roofY - 6} width={5} height={6} fill="#64748b" rx="0.5" />
              
              {/* Modern Chimney block */}
              <rect
                x={buildingLeft + buildingWidth - 85}
                y={roofY - 32}
                width={14}
                height={22}
                fill="#cbd5e1"
                stroke="#64748b"
                strokeWidth="0.75"
              />
              <rect
                x={buildingLeft + buildingWidth - 87}
                y={roofY - 35}
                width={18}
                height={3}
                fill="#475569"
              />

              <text
                x={buildingLeft + buildingWidth / 2}
                y={roofY - 14}
                textAnchor="middle"
                className="fill-brand-navy-400 text-[8.5px] font-bold uppercase tracking-widest font-display select-none"
              >
                ÇATI KATI ORTAK ALANI
              </text>
            </g>
            
            {/* 2. BUILDING FLOORS */}
            {floors.length === 0 ? (
              <g>
                {/* Technical wireframe placeholder sitting exactly on top of Zemin Kotu */}
                <rect
                  x={buildingLeft}
                  y={roofY}
                  width={buildingWidth}
                  height={floorHeight - 5}
                  fill="rgba(29, 47, 71, 0.01)"
                  stroke="#cbd5e1"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                  rx="4"
                />
                <path
                  d={`M ${buildingLeft} ${roofY} L ${buildingLeft + buildingWidth} ${roofY + floorHeight - 5} M ${buildingLeft + buildingWidth} ${roofY} L ${buildingLeft} ${roofY + floorHeight - 5}`}
                  stroke="rgba(29, 47, 71, 0.015)"
                  strokeWidth="0.5"
                />
                <foreignObject x={buildingLeft + 30} y={roofY + 12} width={buildingWidth - 60} height={floorHeight - 35}>
                  <div className="w-full h-full flex flex-col items-center justify-center text-center select-none">
                    <span className="text-[10px] font-bold font-display uppercase tracking-widest text-brand-navy-800">
                      Bina Modeli Boş
                    </span>
                    <span className="text-[8.5px] font-medium leading-relaxed text-brand-navy-450 mt-0.5 max-w-[340px] block">
                      Soldaki pafta şablonlarından birini uygulayın veya yukarıdaki araç çubuğunu kullanarak ilk katınızı yerleştirin.
                    </span>
                  </div>
                </foreignObject>
              </g>
            ) : (
              floors.map((floor, index) => {
                const y = groundY - topKots[floor.id] * SCALE;
                const height = (floor.heightMeter ?? 3.0) * SCALE;
                const bottomKot = bottomKots[floor.id];
                return (
                  <FloorRow
                    key={floor.id}
                    floor={floor}
                    maxLevel={0}
                    y={y}
                    width={buildingWidth}
                    height={height - 5}
                    bottomKot={bottomKot}
                    onOpenQuickAdd={(floorId, x, y) => {
                      setActiveQuickAdd(prev => (prev?.floorId === floorId ? null : { floorId, x, y }));
                    }}
                  />
                );
              })
            )}

            {/* 3. ZEMIN KOTU REFERANS ÇİZGİSİ */}
            <g>
              {/* Broken/inclined custom reference path */}
              <path
                d={groundLinePoints.map((p, idx) => {
                  const x = 20 + (p.xPercent / 100) * (canvasWidth - 40);
                  const y = groundY - p.yOffsetMeter * SCALE;
                  return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                }).join(' ')}
                stroke={isEditingGroundLine ? '#7c3aed' : '#475569'}
                strokeWidth={isEditingGroundLine ? '2' : '1.25'}
                strokeDasharray="6,3"
                fill="none"
                opacity={isEditingGroundLine ? '0.85' : '0.6'}
              />
              {/* Subtle filled area below ground path to represent land/earth */}
              <path
                d={`
                  M ${20},${canvasHeight}
                  L ${20},${groundY - groundLinePoints[0].yOffsetMeter * SCALE}
                  ${groundLinePoints.map((p) => {
                    const x = 20 + (p.xPercent / 100) * (canvasWidth - 40);
                    const y = groundY - p.yOffsetMeter * SCALE;
                    return `L ${x} ${y}`;
                  }).join(' ')}
                  L ${canvasWidth - 20},${canvasHeight}
                  Z
                `}
                fill="#f1f5f9"
                opacity="0.35"
                pointerEvents="none"
              />

              {/* Ground line labels along the path vertices */}
              {groundLinePoints.map((p, idx) => {
                const x = 20 + (p.xPercent / 100) * (canvasWidth - 40);
                const y = groundY - p.yOffsetMeter * SCALE;
                
                // Only draw label for start, end, or when offset is significant
                const labelText = idx === 0 
                  ? `ZEMİN KOTU ${formatKot(p.yOffsetMeter)}` 
                  : Math.abs(p.yOffsetMeter) > 0.05 
                    ? formatKot(p.yOffsetMeter)
                    : '';
                
                if (!labelText) return null;
                
                return (
                  <text
                    key={`lbl-${p.id}`}
                    x={idx === 0 ? buildingLeft - 8 : x}
                    y={idx === 0 ? y - 5 : y - 8}
                    fontSize="7"
                    fontWeight="600"
                    fill="#475569"
                    fontFamily="Outfit, Inter"
                    textAnchor={idx === 0 ? 'end' : 'middle'}
                    opacity="0.75"
                    className="select-none"
                  >
                    {labelText}
                  </text>
                );
              })}

              {/* Draggable control points when in ground line edit mode */}
              {isEditingGroundLine && groundLinePoints.map((p, idx) => {
                const x = 20 + (p.xPercent / 100) * (canvasWidth - 40);
                const y = groundY - p.yOffsetMeter * SCALE;
                const isBoundary = p.xPercent === 0 || p.xPercent === 100;
                const isHovered = p.id === hoveredPointId;
                
                return (
                  <g key={`pt-group-${p.id}`}>
                    {/* Outer glow on hover */}
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 8 : 4}
                      fill={isHovered ? 'rgba(124, 58, 237, 0.2)' : 'transparent'}
                      className="transition-all duration-150 cursor-pointer"
                      onMouseEnter={() => setHoveredPointId(p.id)}
                      onMouseLeave={() => setHoveredPointId(null)}
                    />
                    {/* Core handle */}
                    <circle
                      cx={x}
                      cy={y}
                      r={5}
                      fill="#7c3aed"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      className="cursor-ns-resize shadow-md"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setDraggedPointId(p.id);
                      }}
                      onMouseEnter={() => setHoveredPointId(p.id)}
                      onMouseLeave={() => setHoveredPointId(null)}
                    />
                    {/* Delete button for intermediate points */}
                    {!isBoundary && isHovered && (
                      <g 
                        transform={`translate(${x}, ${y + 14})`} 
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPointId(p.id)}
                        onMouseLeave={() => setHoveredPointId(null)}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteGroundPoint(p.id);
                        }}
                      >
                        <rect x="-8" y="-6" width="16" height="12" fill="#ef4444" rx="3" />
                        <text x="0" y="2.5" textAnchor="middle" fontSize="9" fill="#ffffff" fontWeight="bold" className="select-none">×</text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Drag Tooltip */}
              {draggedPointId && (() => {
                const pt = groundLinePoints.find(p => p.id === draggedPointId);
                if (!pt) return null;
                const x = 20 + (pt.xPercent / 100) * (canvasWidth - 40);
                const y = groundY - pt.yOffsetMeter * SCALE;
                return (
                  <g transform={`translate(${x}, ${y - 24})`}>
                    <rect x="-35" y="-10" width="70" height="16" fill="#1e293b" rx="4" />
                    <polygon points="0,9 -4,6 4,6" fill="#1e293b" />
                    <text x="0" y="1" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">
                      Kot: {pt.yOffsetMeter > 0 ? '+' : ''}{pt.yOffsetMeter.toFixed(2)}m
                    </text>
                  </g>
                );
              })()}
            </g>

            {/* 4. SHEET TITLE BLOCK (PAFTA ANTETİ) - standard CAD block details */}
            <g transform={`translate(${buildingLeft + buildingWidth - 110}, ${canvasHeight - 48})`} className="opacity-75 select-none">
              {/* Border block */}
              <rect x="0" y="0" width="110" height="38" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.75" rx="3" />
              <line x1="0" y1="12" x2="110" y2="12" stroke="#cbd5e1" strokeWidth="0.5" />
              <line x1="0" y1="25" x2="110" y2="25" stroke="#cbd5e1" strokeWidth="0.5" />
              <line x1="55" y1="12" x2="55" y2="38" stroke="#cbd5e1" strokeWidth="0.5" />
              
              {/* Technical typography texts */}
              <text x="5" y="8.5" fontSize="6.5" fontWeight="bold" fill="#475569" fontFamily="Inter" tracking-wider="true">PAFTA: K-101</text>
              <text x="5" y="19.5" fontSize="5.5" fontWeight="semibold" fill="#64748b" fontFamily="Inter">ÖLÇEK: 1/100</text>
              <text x="60" y="19.5" fontSize="5.5" fontWeight="semibold" fill="#64748b" fontFamily="Inter">REV: R01</text>
              <text x="5" y="32" fontSize="5.5" fontWeight="semibold" fill="#64748b" fontFamily="Inter">TARİH: {new Date().toLocaleDateString('tr-TR')}</text>
              <text x="60" y="32" fontSize="5.5" fontWeight="bold" fill="#1d2f47" fontFamily="Outfit, Inter">KESİT</text>
            </g>
          </svg>
          {activeQuickAdd && (
            <>
              {/* Transparent backdrop overlay to close dropdown on click-away */}
              <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setActiveQuickAdd(null)} 
              />
              <div
                className="absolute z-50 bg-white rounded-xl border border-brand-sand-200 shadow-xl py-1 min-w-[130px] max-h-[220px] overflow-y-auto"
                style={{ left: `${activeQuickAdd.x}px`, top: `${activeQuickAdd.y}px` }}
              >
                {QUICK_ADD_ITEMS.map(({ type, label }) => {
                  const Icon = getElementIcon(type);
                  return (
                    <button
                      key={type}
                      onClick={() => {
                        addElementToFloor(activeQuickAdd.floorId, type);
                        setActiveQuickAdd(null);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold text-brand-navy-800 hover:bg-brand-sand-50 transition-colors text-left"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Legend & Details */}
      <div className="w-full flex flex-wrap gap-4 justify-center items-center mt-3 pt-3 border-t border-brand-sand-100 text-[10px] text-brand-navy-600 no-print">
        <span className="font-bold uppercase tracking-widest text-brand-navy-400 text-[8.5px] select-none">PAFTA LEJANDI:</span>
        {project.owners.map(owner => (
          <div key={owner.id} className="flex items-center gap-1.5 bg-brand-sand-50/60 px-2.5 py-1 rounded-xl border border-brand-sand-200/50 hover:bg-brand-sand-100/50 transition-colors duration-200">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: owner.color }} />
            <span className="font-semibold text-brand-navy-950 text-[9px] uppercase tracking-wide">{owner.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
