import React, { useState, useRef, useEffect } from 'react';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { Floor, BuildingElement, Owner } from '../../types/project';
import { getFloorTotalGrossArea, normalizeElementWidths, computeElementCoords } from '../../utils/calculations';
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
  { type: 'penthouse', label: 'Çatı Piyesi' },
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

interface FloorBlockAreaProps {
  floorId: string;
  blockId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isRoofFloor: boolean;
  level: number;
  isSharedBasement?: boolean;
  isEmpty?: boolean;
  blockName?: string;
  onQuickAdd?: () => void;
}

const FloorBlockArea: React.FC<FloorBlockAreaProps> = ({
  floorId,
  blockId,
  x,
  y,
  width,
  height,
  isRoofFloor,
  level,
  isSharedBasement,
  isEmpty,
  blockName,
  onQuickAdd,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `${floorId}_${blockId}`,
    data: {
      floorId,
      blockId,
      isFloor: true
    }
  });

  return (
    <g ref={setNodeRef}>
      {isRoofFloor ? (
        <g>
          <polygon
            points={`
              ${x - 4},${y + height}
              ${x + width / 2},${y - 40}
              ${x + width + 4},${y + height}
            `}
            fill={isOver ? 'rgba(109, 40, 217, 0.06)' : 'url(#roofGrad)'}
            stroke={isOver ? '#7c3aed' : '#cbd5e1'}
            strokeWidth={isOver ? '2' : '1.25'}
            className="transition-all duration-200"
            strokeLinejoin="round"
          />
          <line
            x1={x + width / 2}
            y1={y - 40}
            x2={x + width / 2}
            y2={y + height}
            stroke="#cbd5e1"
            strokeWidth="0.75"
            strokeDasharray="3,3"
          />
          {/* Dynamic Chimney block sitting exactly on the roof slope */}
          {(() => {
            const chimneyX = x + width - 40;
            const distX = (width / 2) - 40;
            const chimneyBaseY = (y - 40) + (distX / (width / 2)) * (height + 40);
            return (
              <g>
                <rect
                  x={chimneyX}
                  y={chimneyBaseY - 22}
                  width={14}
                  height={22}
                  fill="#cbd5e1"
                  stroke="#64748b"
                  strokeWidth="0.75"
                />
                <rect
                  x={chimneyX - 2}
                  y={chimneyBaseY - 25}
                  width={18}
                  height={3}
                  fill="#475569"
                />
              </g>
            );
          })()}
        </g>
      ) : isSharedBasement ? (
        <g>
          {/* Ortak bodrum: diagonal hatching pattern */}
          <defs>
            <pattern id={`shared-hatch-${floorId}`} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#b45309" strokeWidth="1.0" opacity="0.65" />
            </pattern>
          </defs>
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            fill={isOver ? 'rgba(217, 119, 6, 0.15)' : `url(#shared-hatch-${floorId})`}
            stroke={isOver ? '#b45309' : '#d97706'}
            strokeWidth={isOver ? '2.5' : '2'}
            strokeDasharray="5,3"
            className="transition-all duration-200"
          />
          {/* Base fill underneath the hatching */}
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            fill="rgba(245, 158, 11, 0.16)"
            className="pointer-events-none"
          />
          {/* Slab line */}
          <line
            x1={x}
            y1={y + height}
            x2={x + width}
            y2={y + height}
            stroke="#b45309"
            strokeWidth="2.5"
          />
        </g>
      ) : (
        <g>
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            fill={isOver ? 'rgba(109, 40, 217, 0.06)' : level < 0 ? '#f8fafc' : '#ffffff'}
            stroke={isOver ? '#7c3aed' : '#cbd5e1'}
            strokeWidth={isOver ? '2' : '1'}
            className="transition-all duration-200"
          />
          {/* Decorative Slab joint line at bottom to represent real structural floors */}
          <line
            x1={x}
            y1={y + height}
            x2={x + width}
            y2={y + height}
            stroke="#94a3b8"
            strokeWidth="1.5"
          />
        </g>
      )}

      {/* Dynamic isOver Overlay inside this specific block column */}
      {isOver && (
        <foreignObject x={x} y={isRoofFloor ? y - 40 : y} width={width} height={isRoofFloor ? height + 40 : height} className="pointer-events-none">
          <div className="w-full h-full bg-violet-600/10 backdrop-blur-[0.5px] border border-dashed border-violet-500 rounded flex items-center justify-center">
            <span className="text-[9px] font-bold text-violet-700 bg-white/95 px-2 py-0.5 rounded-full shadow-lg border border-violet-100 flex items-center gap-1.5 animate-pulse">
              Buraya Bırakın
            </span>
          </div>
        </foreignObject>
      )}

      {/* Empty block placeholder — rendered INSIDE the droppable so drops are not blocked */}
      {isEmpty && !isOver && (
        <foreignObject x={x} y={y} width={width} height={height} className="pointer-events-none">
          <div className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed border-brand-sand-200 rounded p-1">
            <span className="text-[8px] text-brand-navy-400 font-semibold italic select-none text-center">
              Boş ({blockName})
            </span>
            {onQuickAdd && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onQuickAdd();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-brand-navy-950 hover:bg-brand-navy-900 text-white text-[7.5px] font-bold transition-all pointer-events-auto"
              >
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg> Ekle
              </button>
            )}
          </div>
        </foreignObject>
      )}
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
  onOpenQuickAdd: (floorId: string, x: number, y: number, blockId?: string) => void;
  elCoords: Record<string, import('../../utils/calculations').ElementVisualCoords>;
}

const FloorRow: React.FC<FloorRowProps> = ({ floor, y, width, height, bottomKot, onOpenQuickAdd, elCoords }) => {
  const { selectedElement, selectElement, reorderElements, removeFloor, moveFloor, addElementToFloor, deleteElement, project, updateFloorHeight, toggleSharedBasement } = useOfferDesignerStore();

  const floors = project?.floors || [];
  const floorIndex = floors.findIndex((f) => f.id === floor.id);
  const isTop = floorIndex === 0;
  const isBottom = floorIndex === floors.length - 1;
  
  const isRoofFloor = isTop && (floor.elements.some(el => el.type === 'penthouse') || floor.name.toLowerCase().includes('çatı') || (floor.isDuplex && floor.duplexType === 'upper'));

  const floorTotal = getFloorTotalGrossArea(floor);
  const buildingLeft = 95;
  const LABEL_WIDTH = 145;

  const activeBlocks = project?.blocks && project.blocks.length > 1 ? project.blocks : [];
  const numBlocks = activeBlocks.length;

  // Ortak bodrum: çok bloklu yapıda tüm blokları kaplayan ortak alan
  const isSharedBasement = !!floor.isSharedBasement && numBlocks > 1;


  const handleMove = (index: number, direction: 'left' | 'right', e: React.MouseEvent, blockElements: BuildingElement[]) => {
    e.stopPropagation();
    const otherElements = floor.elements.filter(el => !blockElements.some(be => be.id === el.id));
    if (direction === 'left' && index > 0) {
      const newBlockElements = [...blockElements];
      const temp = newBlockElements[index];
      newBlockElements[index] = newBlockElements[index - 1];
      newBlockElements[index - 1] = temp;
      
      let blockElIdx = 0;
      const newElements = floor.elements.map(el => {
        if (blockElements.some(be => be.id === el.id)) {
          return newBlockElements[blockElIdx++];
        }
        return el;
      });
      reorderElements(floor.id, newElements);
    } else if (direction === 'right' && index < blockElements.length - 1) {
      const newBlockElements = [...blockElements];
      const temp = newBlockElements[index];
      newBlockElements[index] = newBlockElements[index + 1];
      newBlockElements[index + 1] = temp;
      
      let blockElIdx = 0;
      const newElements = floor.elements.map(el => {
        if (blockElements.some(be => be.id === el.id)) {
          return newBlockElements[blockElIdx++];
        }
        return el;
      });
      reorderElements(floor.id, newElements);
    }
  };

  const defaultBlockId = activeBlocks.length > 0 ? activeBlocks[0].id : undefined;

  return (
    <g>
      {/* 1. Floor block areas (background & structures) */}
      {floor.isBasement || floor.level < 0 || numBlocks <= 1 || isSharedBasement ? (
        (() => {
          const targetBlockId = activeBlocks.length > 0 ? activeBlocks[0].id : 'default';
          const blockId = floor.isBasement || floor.level < 0 ? 'shared' : targetBlockId;
          return (
            <FloorBlockArea
              floorId={floor.id}
              blockId={blockId}
              x={buildingLeft}
              y={y}
              width={width}
              height={height}
              isRoofFloor={isRoofFloor}
              level={floor.level}
              isSharedBasement={isSharedBasement}
            />
          );
        })()
      ) : (
        (() => {
          const blockWidth = (width - (numBlocks - 1) * 80) / numBlocks;
          return activeBlocks.map((block, blockIdx) => {
            const blockElements = floor.elements.filter(el => {
              if (el.blockId === block.id) return true;
              if (!el.blockId || !activeBlocks.some(b => b.id === el.blockId)) return blockIdx === 0;
              return false;
            });
            const bx = buildingLeft + blockIdx * (blockWidth + 80);
            return (
              <FloorBlockArea
                key={block.id}
                floorId={floor.id}
                blockId={block.id}
                x={bx}
                y={y}
                width={blockWidth}
                height={height}
                isRoofFloor={isRoofFloor}
                level={floor.level}
                isEmpty={blockElements.length === 0}
                blockName={block.name}
                onQuickAdd={() => onOpenQuickAdd(floor.id, bx + blockWidth / 2 - 65, y + height / 2 - 10, block.id)}
              />
            );
          });
        })()
      )}

      {/* 2. Elevation Markers (CAD style) */}
      <g transform={`translate(${buildingLeft - 18}, ${y + height})`} className="opacity-60 select-none">
        <polygon points="0,0 -4,-5 4,-5" fill="#475569" />
        <line x1="-8" y1="-5" x2="8" y2="-5" stroke="#475569" strokeWidth="0.75" />
        <text x="-12" y="-2" fontSize="7" fontWeight="bold" className="fill-brand-navy-950 font-display" textAnchor="end">
          {formatKot(bottomKot)}m
        </text>
      </g>

      {isTop && (
        <g transform={`translate(${buildingLeft - 18}, ${y})`} className="opacity-60 select-none">
          <polygon points="0,0 -4,-5 4,-5" fill="#475569" />
          <line x1="-8" y1="-5" x2="8" y2="-5" stroke="#475569" strokeWidth="0.75" />
          <text x="-12" y="-2" fontSize="7" fontWeight="bold" className="fill-brand-navy-950 font-display" textAnchor="end">
            {formatKot(bottomKot + floor.heightMeter)}m
          </text>
        </g>
      )}

      {/* 3. Right-side Floor Label */}
      <foreignObject x={buildingLeft + width + 8} y={y} width={LABEL_WIDTH} height={height}>
        <div className="flex flex-col items-start justify-center pl-1 h-full select-none gap-0.5">
          <div className="flex items-center justify-between w-full pr-1">
            <span className="text-[9px] font-bold text-brand-navy-950 leading-none font-display uppercase tracking-wide truncate max-w-[125px]" title={floor.name}>
              {floor.name}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); removeFloor(floor.id); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-0.5 text-brand-navy-450 hover:text-red-650 hover:bg-red-50 rounded transition-colors shrink-0"
              title="Katı Sil"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          </div>
          <span className="text-[7.5px] font-bold text-brand-navy-500 uppercase leading-none mt-0.5">
            Kot: {formatKot(bottomKot)}m • {floorTotal} m²
          </span>
          {/* Ortak Bodrum Toggle — sadece bodrum ve çok bloklu yapıda göster */}
          {(floor.isBasement || floor.level < 0) && numBlocks > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                toggleSharedBasement(floor.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[7px] font-bold transition-all border mt-0.5 ${
                isSharedBasement
                  ? 'bg-amber-100 border-amber-400 text-amber-800'
                  : 'bg-white border-brand-sand-300 text-brand-navy-500 hover:border-amber-300 hover:text-amber-700'
              }`}
              title={isSharedBasement ? 'Blok bazında göster' : 'Ortak bodrum olarak işaretle'}
            >
              <span>{isSharedBasement ? '⊞ Ortak' : '⊟ Blok Bazlı'}</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 mt-1 relative">
            <div className="flex items-center gap-0.5 shrink-0">
              <span className="text-[7px] font-bold text-brand-navy-450 uppercase">H:</span>
              <input
                type="number"
                step="0.05"
                min="1.5"
                max="6.0"
                value={floor.heightMeter ?? 3.0}
                onChange={(e) => updateFloorHeight(floor.id, Number(e.target.value) || 3.0)}
                className="w-10 text-[8px] font-bold text-brand-navy-950 border border-brand-sand-300 rounded px-1 py-0.5 bg-white text-center focus:outline-none"
                title="Kat Yüksekliği"
              />
            </div>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onOpenQuickAdd(floor.id, buildingLeft + width + 8, y + 68, defaultBlockId);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-0.5 text-brand-navy-450 hover:text-violet-600 hover:bg-violet-50 rounded transition-colors shrink-0"
              title="Hızlı Eleman Ekle"
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
            
            <button
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); moveFloor(floor.id, 'up'); }}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={isTop}
              className="p-0.5 text-brand-navy-450 hover:text-brand-navy-950 hover:bg-brand-sand-100 rounded disabled:opacity-20 transition-colors shrink-0"
              title="Katı Yukarı Taşı"
            >
              <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
            
            <button
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); moveFloor(floor.id, 'down'); }}
              onPointerDown={(e) => e.stopPropagation()}
              disabled={isBottom}
              className="p-0.5 text-brand-navy-450 hover:text-brand-navy-950 hover:bg-brand-sand-100 rounded disabled:opacity-20 transition-colors shrink-0"
              title="Katı Aşağı Taşı"
            >
              <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          </div>
        </div>
      </foreignObject>

      {/* 4. Render Elements or Empty Placeholders inside Floor */}
      {floor.isBasement || floor.level < 0 || numBlocks <= 1 || isSharedBasement ? (
        (() => {
          const targetBlockId = activeBlocks.length > 0 ? activeBlocks[0].id : 'default';
          const blockId = floor.isBasement || floor.level < 0 ? 'shared' : targetBlockId;

          
          if (floor.elements.length === 0) {
            return (
              <foreignObject x={buildingLeft} y={y} width={width} height={height}>
                <div className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed border-brand-sand-200 rounded">
                  <span className="text-[8.5px] text-brand-navy-400 font-semibold italic select-none">
                    Bu kata eleman sürükleyin veya ekleyin
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      onOpenQuickAdd(floor.id, buildingLeft + width / 2 - 65, y + height / 2 - 10, blockId);
                    }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-brand-navy-950 hover:bg-brand-navy-900 text-white text-[8px] font-bold transition-all"
                  >
                    <Plus className="w-2.5 h-2.5" /> Eleman Ekle
                  </button>
                </div>
              </foreignObject>
            );
          }

          return floor.elements.map((el, idx) => {
            const coords = elCoords[el.id];
            if (!coords) return null;
            const owner = project?.owners.find((o) => o.id === el.ownerId) || project?.owners[0];
            const isSelected = selectedElement?.id === el.id;

            return (
              <DraggableElementWrapper
                key={el.id}
                el={el}
                floorId={floor.id}
                elWidth={coords.width}
                y={coords.y}
                elX={coords.x}
                height={coords.height}
                owner={owner}
                isSelected={isSelected}
                idx={idx}
                elementsLength={floor.elements.length}
                floorTotal={floorTotal}
                handleMove={(i, dir, ev) => handleMove(i, dir, ev, floor.elements)}
                selectElement={selectElement}
                deleteElement={deleteElement}
              />
            );
          });
        })()
      ) : (
        (() => {
          const blockWidth = (width - (numBlocks - 1) * 80) / numBlocks;
          return activeBlocks.map((block, blockIdx) => {
            const blockElements = floor.elements.filter(el => {
              if (el.blockId === block.id) return true;
              if (!el.blockId || !activeBlocks.some(b => b.id === el.blockId)) {
                return blockIdx === 0;
              }
              return false;
            });

            if (blockElements.length === 0) return null;

            return blockElements.map((el, idx) => {
              const coords = elCoords[el.id];
              if (!coords) return null;
              const owner = project?.owners.find((o) => o.id === el.ownerId) || project?.owners[0];
              const isSelected = selectedElement?.id === el.id;

              return (
                <DraggableElementWrapper
                  key={el.id}
                  el={el}
                  floorId={floor.id}
                  elWidth={coords.width}
                  y={coords.y}
                  elX={coords.x}
                  height={coords.height}
                  owner={owner}
                  isSelected={isSelected}
                  idx={idx}
                  elementsLength={blockElements.length}
                  floorTotal={floorTotal}
                  handleMove={(i, dir, ev) => handleMove(i, dir, ev, blockElements)}
                  selectElement={selectElement}
                  deleteElement={deleteElement}
                />
              );
            });
          });
        })()
      )}
    </g>
  );
};


export const BuildingCanvas: React.FC = () => {
  const { project, addFloor, addDuplexFloor, addElementToFloor, updateGroundLine, addBlock, removeBlock, updateBlockName } = useOfferDesignerStore();
  const [activeQuickAdd, setActiveQuickAdd] = useState<{ floorId: string; x: number; y: number; blockId?: string } | null>(null);

  // Container measurement for responsive SVG sizing
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(900);
  
  // Zemin Kotu Customization States
  const [isEditingGroundLine, setIsEditingGroundLine] = useState(false);
  const [draggedPointId, setDraggedPointId] = useState<string | null>(null);
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);

  // Measure container to make SVG fill available width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(Math.floor(entry.contentRect.width));
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!project) return null;

  const floors = project.floors;
  const topmostFloor = floors[0];
  const hasRoofElements = topmostFloor && (topmostFloor.elements.some(el => el.type === 'penthouse') || topmostFloor.name.toLowerCase().includes('çatı') || (topmostFloor.isDuplex && topmostFloor.duplexType === 'upper'));

  // Dynamic dimensions — expand with available container width
  const buildingLeft = 95;
  const RIGHT_MARGIN = 160; // space for floor labels (LABEL_WIDTH=145 + buffer)
  const buildingWidth = Math.max(620, containerWidth - buildingLeft - RIGHT_MARGIN - 2);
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
  const canvasWidth = buildingLeft + buildingWidth + RIGHT_MARGIN;
  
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
    <div ref={containerRef} className="w-full flex flex-col items-center">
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
              onClick={() => addDuplexFloor('normal')}
              className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-brand-sand-100 text-brand-navy-800 hover:text-brand-navy-950 rounded-lg text-[11px] font-semibold transition-all duration-200 border border-brand-sand-200/40"
              title="Çatı katı ve altındaki normal katı dubleks olarak ekler."
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              Dubleks Kat Ekle
            </button>
            <button
              onClick={() => addDuplexFloor('reverse')}
              className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-brand-sand-100 text-brand-navy-800 hover:text-brand-navy-950 rounded-lg text-[11px] font-semibold transition-all duration-200 border border-brand-sand-200/40"
              title="Zemin katı ve altındaki bodrum katı ters dubleks olarak ekler/ilişkilendirir."
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              Ters Dubleks Kat Ekle
            </button>
            <button
              onClick={() => addFloor(true)}
              className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-brand-sand-100 text-brand-navy-800 hover:text-brand-navy-950 rounded-lg text-[11px] font-semibold transition-all duration-200 border border-brand-sand-200/40"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              Bodrum Ekle
            </button>
          </div>

          {/* Blok Yönetimi Section */}
          <div className="flex bg-brand-sand-50/50 p-1 border border-brand-sand-200/80 rounded-xl gap-1.5 shrink-0 shadow-sm items-center">
            {project.blocks && project.blocks.map((block) => (
              <div key={block.id} className="flex items-center gap-1 bg-white border border-brand-sand-200/60 rounded-lg px-2 py-0.5 shadow-sm">
                <input
                  type="text"
                  value={block.name}
                  onChange={(e) => updateBlockName(block.id, e.target.value)}
                  className="w-14 bg-transparent text-[10px] font-bold text-brand-navy-900 focus:outline-none focus:border-brand-navy-400 border-b border-transparent text-center"
                  placeholder="Blok Adı"
                />
                <button
                  onClick={() => removeBlock(block.id)}
                  className="p-0.5 text-brand-navy-450 hover:text-red-650 rounded transition-colors shrink-0"
                  title="Bloku Sil"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const nextLetter = String.fromCharCode(65 + (project.blocks?.length || 0));
                addBlock(`${nextLetter} Blok`);
              }}
              className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-brand-sand-100 text-brand-navy-800 hover:text-brand-navy-950 rounded-lg text-[11px] font-semibold transition-all duration-200 border border-brand-sand-200/40 shadow-sm"
              title="Yeni Blok Ekle"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2] text-brand-navy-500" />
              Blok Ekle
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
      <div className="w-full py-2 overflow-x-auto">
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
            {!hasRoofElements && (() => {
              const activeBlocks = project.blocks && project.blocks.length > 1 ? project.blocks : [];
              const numBlocks = activeBlocks.length;
              
              if (numBlocks > 1) {
                // Per-block independent roofs
                const gapBetweenBlocks = 80;
                const blockWidth = (buildingWidth - (numBlocks - 1) * gapBetweenBlocks) / numBlocks;
                return (
                  <g>
                    {activeBlocks.map((block, blockIdx) => {
                      const bx = buildingLeft + blockIdx * (blockWidth + gapBetweenBlocks);
                      const roofPeakHeight = 38;
                      const chimneyXLocal = blockWidth - 32;
                      const distX = (blockWidth / 2) - 32;
                      const chimneyBaseY = (roofY - roofPeakHeight) + (distX / (blockWidth / 2 + 4)) * roofPeakHeight;
                      return (
                        <g key={block.id}>
                          <polygon
                            points={`
                              ${bx - 4},${roofY}
                              ${bx + blockWidth / 2},${roofY - roofPeakHeight}
                              ${bx + blockWidth + 4},${roofY}
                            `}
                            fill="url(#roofGrad)"
                            stroke="#64748b"
                            strokeWidth="1.25"
                            strokeLinejoin="round"
                          />
                          <line
                            x1={bx + blockWidth / 2}
                            y1={roofY - roofPeakHeight}
                            x2={bx + blockWidth / 2}
                            y2={roofY}
                            stroke="#94a3b8"
                            strokeWidth="0.75"
                            strokeDasharray="3,3"
                          />
                          {/* Parapets */}
                          <rect x={bx - 4} y={roofY - 5} width={4} height={5} fill="#64748b" rx="0.5" />
                          <rect x={bx + blockWidth} y={roofY - 5} width={4} height={5} fill="#64748b" rx="0.5" />
                          {/* Chimney */}
                          <rect
                            x={bx + chimneyXLocal}
                            y={chimneyBaseY - 16}
                            width={10}
                            height={16}
                            fill="#cbd5e1"
                            stroke="#64748b"
                            strokeWidth="0.75"
                          />
                          <rect
                            x={bx + chimneyXLocal - 2}
                            y={chimneyBaseY - 19}
                            width={14}
                            height={3}
                            fill="#475569"
                          />
                          {/* Block label below roof peak */}
                          <text
                            x={bx + blockWidth / 2}
                            y={roofY - roofPeakHeight - 6}
                            textAnchor="middle"
                            fontSize="8"
                            fontWeight="bold"
                            fill="#475569"
                            fontFamily="Outfit, Inter"
                          >
                            {block.name}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              }
              
              // Single block / no blocks — original full-width roof
              return (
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
                  <line
                    x1={buildingLeft + buildingWidth / 2}
                    y1={roofY - 45}
                    x2={buildingLeft + buildingWidth / 2}
                    y2={roofY}
                    stroke="#94a3b8"
                    strokeWidth="0.75"
                    strokeDasharray="3,3"
                  />
                  <rect x={buildingLeft - 4} y={roofY - 6} width={5} height={6} fill="#64748b" rx="0.5" />
                  <rect x={buildingLeft + buildingWidth - 1} y={roofY - 6} width={5} height={6} fill="#64748b" rx="0.5" />
                  {(() => {
                    const chimneyX = buildingLeft + buildingWidth - 85;
                    const distFromCenter = buildingWidth / 2 - 85;
                    const chimneyBaseY = (roofY - 45) + (distFromCenter / (buildingWidth / 2 + 4)) * 45;
                    return (
                      <g>
                        <rect
                          x={chimneyX}
                          y={chimneyBaseY - 22}
                          width={14}
                          height={22}
                          fill="#cbd5e1"
                          stroke="#64748b"
                          strokeWidth="0.75"
                        />
                        <rect
                          x={chimneyX - 2}
                          y={chimneyBaseY - 25}
                          width={18}
                          height={3}
                          fill="#475569"
                        />
                      </g>
                    );
                  })()}
                </g>
              );
            })()}
            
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
              (() => {
                const elCoords = computeElementCoords(project, buildingLeft, buildingWidth, groundY, SCALE, 80);
                return floors.map((floor, index) => {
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
                      onOpenQuickAdd={(floorId, x, y, blockId) => {
                        setActiveQuickAdd(prev => (prev?.floorId === floorId ? null : { floorId, x, y, blockId }));
                      }}
                      elCoords={elCoords}
                    />
                  );
                });
              })()
            )}

            {/* Duplex stair connections */}
            {(() => {
              const elCoords = computeElementCoords(project, buildingLeft, buildingWidth, groundY, SCALE, 80);
              return floors.flatMap(floor => 
                floor.elements.map(el => {
                  if (!el.linkedElementId) return null;
                  if (el.id > el.linkedElementId) return null; 

                  const partnerEl = floors.flatMap(f => f.elements).find(e => e.id === el.linkedElementId);
                  if (!partnerEl) return null;

                  const coordsA = elCoords[el.id];
                  const coordsB = elCoords[partnerEl.id];
                  if (!coordsA || !coordsB) return null;

                  const upperCoords = coordsA.y < coordsB.y ? coordsA : coordsB;
                  const lowerCoords = coordsA.y < coordsB.y ? coordsB : coordsA;

                  const stairWidth = 14;
                  const rectX = lowerCoords.width > 70
                    ? lowerCoords.x + lowerCoords.width - 20 - stairWidth
                    : (lowerCoords.x + lowerCoords.width / 2 - stairWidth / 2);
                  const rectY = upperCoords.y + upperCoords.height - 12;
                  const rectW = stairWidth;
                  const rectH = (lowerCoords.y + 12) - rectY;

                  const steps = [];
                  const stepGap = 4;
                  for (let sy = rectY + stepGap; sy < rectY + rectH - 2; sy += stepGap) {
                    steps.push(
                      <line
                        key={sy}
                        x1={rectX}
                        y1={sy}
                        x2={rectX + rectW}
                        y2={sy}
                        stroke="#475569"
                        strokeWidth="0.75"
                      />
                    );
                  }

                  return (
                    <g key={`stair-${el.id}`} className="pointer-events-none">
                      <rect
                        x={rectX}
                        y={rectY}
                        width={rectW}
                        height={rectH}
                        fill="#ffffff"
                        stroke="#475569"
                        strokeWidth="1"
                      />
                      {steps}
                    </g>
                  );
                })
              );
            })()}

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
                    x={idx === 0 ? buildingLeft - 12 : x}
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
                        addElementToFloor(activeQuickAdd.floorId, type, activeQuickAdd.blockId);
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
