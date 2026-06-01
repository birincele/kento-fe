import React from 'react';
import { Project, ElementType } from '../../../types/project';
import { normalizeElementWidths, computeElementCoords } from '../../../utils/calculations';
import { getElementIcon, getElementLabel } from '../../../utils/elementVisuals';
import { PdfHeader } from './PdfHeader';
import { PdfFooter } from './PdfFooter';

interface PdfSchemePageProps {
  project: Project;
}

const COMMON_AREA_TYPES = new Set<ElementType>([
  'stairs',
  'parking',
  'elevator',
  'shelter',
  'hallway',
  'common',
  'technical'
]);

// Helper to convert hex to soft RGBA
const getSoftRgba = (hexColor: string, alpha = 0.15): string => {
  if (!hexColor) return `rgba(241, 245, 249, ${alpha})`;
  const cleanHex = hexColor.replace('#', '');
  if (cleanHex.length !== 6) return hexColor;
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const PdfSchemePage: React.FC<PdfSchemePageProps> = ({ project }) => {
  const sortedFloors = [...project.floors].sort((a, b) => b.level - a.level);
  const topmostFloor = sortedFloors[0];
  const hasRoofElements = topmostFloor && (topmostFloor.elements.some(el => el.type === 'penthouse') || topmostFloor.name.toLowerCase().includes('çatı') || (topmostFloor.isDuplex && topmostFloor.duplexType === 'upper'));
  
  const aboveGroundFloors = project.floors.filter(f => !f.isBasement && f.level >= 0).sort((a, b) => a.level - b.level);
  const basementFloors = project.floors.filter(f => f.isBasement).sort((a, b) => b.level - a.level);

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
  });  // SVG dimensions
  const svgWidth = 580;
  const svgHeight = 380;
  const buildingLeft = 80;
  const buildingWidth = 380;

  const buildingTopY = 80;
  const buildingBottomY = 320;
  const availableHeight = buildingBottomY - buildingTopY;

  // Calculate dynamic scale factor (pixels per meter)
  const totalHeightMeters = project.floors.reduce((sum, f) => sum + (f.heightMeter ?? 3.0), 0);
  const scale = totalHeightMeters > 0 ? availableHeight / totalHeightMeters : 1;

  // Determine ground line position
  const totalBasementHeightMeters = basementFloors.reduce((sum, f) => sum + (f.heightMeter ?? 3.2), 0);
  const groundY = buildingBottomY - totalBasementHeightMeters * scale;

  const defaultPoints = [
    { id: 'gp-start', xPercent: 0, yOffsetMeter: 0 },
    { id: 'gp-end', xPercent: 100, yOffsetMeter: 0 }
  ];
  const groundLinePoints = project.groundLine?.points || defaultPoints;

  const formatKot = (val: number): string => {
    if (Math.abs(val) < 0.001) return '±0.00';
    return (val > 0 ? '+' : '') + val.toFixed(2);
  };

  const roofY = hasRoofElements ? groundY - topKots[topmostFloor.id] * scale : 0;
  const roofFHeight = hasRoofElements ? (topmostFloor.heightMeter ?? 3.0) * scale - 3 : 0;
  const roofApexHeight = 1.6 * scale;

  const frameY = hasRoofElements ? roofY + roofFHeight : buildingTopY;
  const frameHeight = hasRoofElements ? availableHeight - (roofY + roofFHeight - buildingTopY) : availableHeight;

  const activeBlocks = project.blocks && project.blocks.length > 1 ? project.blocks : [];
  const numBlocks = activeBlocks.length;
  const blockWidth = numBlocks > 1 ? (buildingWidth - (numBlocks - 1) * 40) / numBlocks : buildingWidth;

  const elCoords = computeElementCoords(project, buildingLeft, buildingWidth, groundY, scale, 45, 40);

  return (
    <div className="pdf-page flex flex-col justify-between bg-white text-slate-900 select-text p-[16mm] min-h-[297mm] w-[210mm] box-border">
      <PdfHeader project={project} title="Şematik Bina Paylaşım Çizimi" />

      <div className="flex-1 flex flex-col justify-start">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            Şematik Bina Paylaşım Görünümü
          </h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Aşağıdaki kesit çizimi, katlar arasında bağımsız bölümlerin brüt alan büyüklüklerine göre orantılı genişliklerde paylaştırılmasını göstermektedir.
          </p>
        </div>

        {/* Big Building Section SVG */}
        <div className="border border-slate-200 rounded-2xl bg-slate-50/30 p-4 flex justify-center items-center h-[420px] mb-4">
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-full"
          >
            <defs>
              {hasRoofElements && (
                numBlocks > 1 ? (
                  activeBlocks.map((block, blockIdx) => {
                    const blockLeft = buildingLeft + blockIdx * (blockWidth + 40);
                    return (
                      <clipPath key={block.id} id={`roof-clip-${block.id}`}>
                        <polygon
                          points={`
                            ${blockLeft},${roofY + roofFHeight}
                            ${blockLeft + blockWidth / 2},${roofY - roofApexHeight}
                            ${blockLeft + blockWidth},${roofY + roofFHeight}
                          `}
                        />
                      </clipPath>
                    );
                  })
                ) : (
                  <clipPath id="roof-clip">
                    <polygon
                      points={`
                        ${buildingLeft},${roofY + roofFHeight}
                        ${buildingLeft + buildingWidth / 2},${roofY - roofApexHeight}
                        ${buildingLeft + buildingWidth},${roofY + roofFHeight}
                      `}
                    />
                  </clipPath>
                )
              )}
            </defs>

            {/* Elegant Background Grid Lines */}
            <g opacity="0.1">
              <line x1={buildingLeft} y1="20" x2={buildingLeft} y2={svgHeight - 20} stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
              <line x1={buildingLeft + buildingWidth} y1="20" x2={buildingLeft + buildingWidth} y2={svgHeight - 20} stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
            </g>

            {/* Roof Representation */}
            {!hasRoofElements && (
              numBlocks > 1 ? (
                (() => {
                  return activeBlocks.map((block, blockIdx) => {
                    const blockLeft = buildingLeft + blockIdx * (blockWidth + 40);
                    return (
                      <g key={`default-roof-${block.id}`}>
                        <polygon
                          points={`
                            ${blockLeft - 2},${buildingTopY}
                            ${blockLeft + blockWidth / 2},${buildingTopY - 28}
                            ${blockLeft + blockWidth + 2},${buildingTopY}
                          `}
                          fill="#f1f5f9"
                          stroke="#475569"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <line
                          x1={blockLeft + blockWidth / 2}
                          y1={buildingTopY - 28}
                          x2={blockLeft + blockWidth / 2}
                          y2={buildingTopY}
                          stroke="#94a3b8"
                          strokeWidth="1"
                          strokeDasharray="2,2"
                        />
                        {/* Chimney */}
                        {(() => {
                          const chimneyX = blockLeft + blockWidth - 30;
                          const distX = (blockWidth / 2) - 30;
                          const chimneyBaseY = (buildingTopY - 28) + (distX / (blockWidth / 2 + 2)) * 28;
                          return (
                            <g>
                              <rect
                                x={chimneyX}
                                y={chimneyBaseY - 15}
                                width={10}
                                height={15}
                                fill="#cbd5e1"
                                stroke="#475569"
                                strokeWidth="0.75"
                              />
                              <rect
                                x={chimneyX - 2}
                                y={chimneyBaseY - 17}
                                width={14}
                                height={2}
                                fill="#475569"
                              />
                            </g>
                          );
                        })()}
                      </g>
                    );
                  });
                })()
              ) : (
                <g>
                  <polygon
                    points={`
                      ${buildingLeft - 2},${buildingTopY}
                      ${buildingLeft + buildingWidth / 2},${buildingTopY - 28}
                      ${buildingLeft + buildingWidth + 2},${buildingTopY}
                    `}
                    fill="#f1f5f9"
                    stroke="#475569"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <line
                    x1={buildingLeft + buildingWidth / 2}
                    y1={buildingTopY - 28}
                    x2={buildingLeft + buildingWidth / 2}
                    y2={buildingTopY}
                    stroke="#94a3b8"
                    strokeWidth="1"
                    strokeDasharray="2,2"
                  />
                  {/* Modern Chimney block sitting exactly on the roof slope */}
                  {(() => {
                    const chimneyX = buildingLeft + buildingWidth - 55;
                    const distFromCenter = buildingWidth / 2 - 55;
                    const chimneyBaseY = (buildingTopY - 28) + (distFromCenter / (buildingWidth / 2 + 2)) * 28;
                    return (
                      <g>
                        <rect
                          x={chimneyX}
                          y={chimneyBaseY - 15}
                          width={10}
                          height={15}
                          fill="#cbd5e1"
                          stroke="#475569"
                          strokeWidth="0.75"
                        />
                        <rect
                          x={chimneyX - 2}
                          y={chimneyBaseY - 17}
                          width={14}
                          height={2}
                          fill="#475569"
                        />
                      </g>
                    );
                  })()}
                </g>
              )
            )}

            {/* Building Frame */}
            {basementFloors.length > 0 && (
              <rect
                x={buildingLeft}
                y={groundY}
                width={buildingWidth}
                height={totalBasementHeightMeters * scale}
                fill="none"
                stroke="#475569"
                strokeWidth="1.5"
              />
            )}

            {numBlocks > 1 ? (
              activeBlocks.map((block, blockIdx) => {
                const blockLeft = buildingLeft + blockIdx * (blockWidth + 40);
                const aboveGroundFrameY = frameY;
                const aboveGroundFrameHeight = groundY - aboveGroundFrameY;
                return (
                  <rect
                    key={`frame-${block.id}`}
                    x={blockLeft}
                    y={aboveGroundFrameY}
                    width={blockWidth}
                    height={aboveGroundFrameHeight}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.5"
                  />
                );
              })
            ) : (
              (() => {
                const aboveGroundFrameY = frameY;
                const aboveGroundFrameHeight = groundY - aboveGroundFrameY;
                return (
                  <rect
                    x={buildingLeft}
                    y={aboveGroundFrameY}
                    width={buildingWidth}
                    height={aboveGroundFrameHeight}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.5"
                  />
                );
              })()
            )}

            {/* Render each floor row */}
            {sortedFloors.map((floor, fIdx) => {
              const y = groundY - topKots[floor.id] * scale;
              const h = (floor.heightMeter ?? 3.0) * scale;
              const fHeight = h - 3; // gap between floors
              const bottomKot = bottomKots[floor.id];
              const isTop = fIdx === 0;
              const isRoofFloor = isTop && (floor.elements.some(el => el.type === 'penthouse') || floor.name.toLowerCase().includes('çatı') || (floor.isDuplex && floor.duplexType === 'upper'));
              const roofApexHeight = 1.6 * scale;
              const floorTotalGross = floor.elements.reduce((sum, el) => sum + el.grossM2, 0);
              const isSharedBasement = !!floor.isSharedBasement && numBlocks > 1;

              return (
                <g key={floor.id}>
                  {/* Floor Outer structures */}
                  {floor.isBasement || floor.level < 0 || numBlocks <= 1 || isSharedBasement ? (
                    isRoofFloor ? (
                      <g>
                        <polygon
                          points={`
                            ${buildingLeft - 2},${y + fHeight}
                            ${buildingLeft + buildingWidth / 2},${y - roofApexHeight}
                            ${buildingLeft + buildingWidth + 2},${y + fHeight}
                          `}
                          fill="#f1f5f9"
                          stroke="#475569"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <line
                          x1={buildingLeft + buildingWidth / 2}
                          y1={y - roofApexHeight}
                          x2={buildingLeft + buildingWidth / 2}
                          y2={y + fHeight}
                          stroke="#94a3b8"
                          strokeWidth="1"
                          strokeDasharray="2,2"
                        />
                        {/* Dynamic Chimney */}
                        {(() => {
                          const chimneyX = buildingLeft + buildingWidth - 55;
                          const distFromCenter = buildingWidth / 2 - 55;
                          const chimneyBaseY = (y - roofApexHeight) + (distFromCenter / (buildingWidth / 2 + 2)) * (fHeight + roofApexHeight);
                          return (
                            <g>
                              <rect
                                x={chimneyX}
                                y={chimneyBaseY - 15}
                                width={10}
                                height={15}
                                fill="#cbd5e1"
                                stroke="#475569"
                                strokeWidth="0.75"
                              />
                              <rect
                                x={chimneyX - 2}
                                y={chimneyBaseY - 17}
                                width={14}
                                height={2}
                                fill="#475569"
                              />
                            </g>
                          );
                        })()}
                      </g>
                    ) : isSharedBasement ? (
                      /* Ortak Bodrum — tam genişlikte, belirgin görünüm */
                      <g>
                        <defs>
                          <pattern id={`pdf-hatch-${floor.id}`} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                            <line x1="0" y1="0" x2="0" y2="8" stroke="#b45309" strokeWidth="1.0" opacity="0.6" />
                          </pattern>
                        </defs>
                        {/* Hatch fill */}
                        <rect
                          x={buildingLeft}
                          y={y}
                          width={buildingWidth}
                          height={fHeight}
                          fill={`url(#pdf-hatch-${floor.id})`}
                          stroke="#d97706"
                          strokeWidth="2"
                          strokeDasharray="5,3"
                        />
                        {/* Amber base tint */}
                        <rect
                          x={buildingLeft}
                          y={y}
                          width={buildingWidth}
                          height={fHeight}
                          fill="rgba(245, 158, 11, 0.16)"
                        />
                        {/* Floor name label centered in shared area */}
                        <foreignObject
                          x={buildingLeft}
                          y={y}
                          width={buildingWidth}
                          height={fHeight}
                        >
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-[8px] font-black uppercase tracking-widest text-amber-900 bg-amber-50/95 px-3 py-0.5 rounded border border-amber-300 select-none shadow-sm">
                              {floor.name}
                            </span>
                          </div>
                        </foreignObject>
                      </g>
                    ) : (
                      <rect
                        x={buildingLeft}
                        y={y}
                        width={buildingWidth}
                        height={fHeight}
                        fill={floor.isBasement ? '#f8fafc' : '#ffffff'}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />
                    )
                  ) : (
                    activeBlocks.map((block, blockIdx) => {
                      const blockLeft = buildingLeft + blockIdx * (blockWidth + 40);
                      return isRoofFloor ? (
                        <g key={`roof-${block.id}`}>
                          <polygon
                            points={`
                              ${blockLeft - 2},${y + fHeight}
                              ${blockLeft + blockWidth / 2},${y - roofApexHeight}
                              ${blockLeft + blockWidth + 2},${y + fHeight}
                            `}
                            fill="#f1f5f9"
                            stroke="#475569"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          />
                          <line
                            x1={blockLeft + blockWidth / 2}
                            y1={y - roofApexHeight}
                            x2={blockLeft + blockWidth / 2}
                            y2={y + fHeight}
                            stroke="#94a3b8"
                            strokeWidth="1"
                            strokeDasharray="2,2"
                          />
                          {/* Dynamic Chimney */}
                          {(() => {
                            const chimneyX = blockLeft + blockWidth - 30;
                            const distX = (blockWidth / 2) - 30;
                            const chimneyBaseY = (y - roofApexHeight) + (distX / (blockWidth / 2 + 2)) * (fHeight + roofApexHeight);
                            return (
                              <g>
                                <rect
                                  x={chimneyX}
                                  y={chimneyBaseY - 15}
                                  width={10}
                                  height={15}
                                  fill="#cbd5e1"
                                  stroke="#475569"
                                  strokeWidth="0.75"
                                />
                                <rect
                                  x={chimneyX - 2}
                                  y={chimneyBaseY - 17}
                                  width={14}
                                  height={2}
                                  fill="#475569"
                                />
                              </g>
                            );
                          })()}
                        </g>
                      ) : (
                        <rect
                          key={`floor-bg-${block.id}`}
                          x={blockLeft}
                          y={y}
                          width={blockWidth}
                          height={fHeight}
                          fill="#ffffff"
                          stroke="#e2e8f0"
                          strokeWidth="1"
                        />
                      );
                    })
                  )}

                  {/* Render Elements inside floor */}
                  {floor.elements.map((el) => {
                    const coords = elCoords[el.id];
                    if (!coords) return null;

                    const owner = project.owners.find(o => o.id === el.ownerId);
                    const isCommon = COMMON_AREA_TYPES.has(el.type) || el.ownerId === 'common' || owner?.type === 'common';
                    
                    const ownerColor = owner?.color || '#cbd5e1';
                    const softBg = getSoftRgba(ownerColor, 0.22); // Increased opacity for richer colors
                    const label = getElementLabel(el.type);
                    const Icon = getElementIcon(el.type);
                    
                    const elBlockId = el.blockId || (activeBlocks.length > 0 ? activeBlocks[0].id : 'default');
                    const clipPathId = isRoofFloor
                      ? (numBlocks > 1 ? `url(#roof-clip-${elBlockId})` : 'url(#roof-clip)')
                      : undefined;

                    // Richer visual styling for PDF common areas
                    let commonFill = '#f8fafc';
                    let commonStroke = '#cbd5e1';
                    let strokeWidth = '0.75';

                    if (isCommon) {
                      strokeWidth = '1.25';
                      if (el.type === 'parking') {
                        commonFill = '#e2e8f0'; // slate-200
                        commonStroke = '#64748b'; // slate-500
                      } else if (el.type === 'stairs' || el.type === 'elevator') {
                        commonFill = '#e4e4e7'; // zinc-200
                        commonStroke = '#71717a'; // zinc-500
                      } else if (el.type === 'shelter') {
                        commonFill = '#e7e5e4'; // stone-200
                        commonStroke = '#78716c'; // stone-500
                      } else if (el.type === 'technical') {
                        commonFill = '#f4f4f5'; // zinc-100
                        commonStroke = '#a1a1aa'; // zinc-400
                      } else if (el.type === 'common') {
                        commonFill = '#ede9fe'; // violet-100
                        commonStroke = '#8b5cf6'; // violet-500
                      } else if (el.type === 'terrace') {
                        commonFill = '#f0f9ff'; // sky-50
                        commonStroke = '#0284c7'; // sky-500
                      } else if (el.type === 'balcony') {
                        commonFill = '#fff7ed'; // orange-50
                        commonStroke = '#f97316'; // orange-500
                      }
                    }

                    return (
                      <g key={el.id} clipPath={clipPathId}>
                        <rect
                          x={coords.x + 0.5}
                          y={coords.y + 0.5}
                          width={Math.max(coords.width - 1, 0)}
                          height={Math.max(coords.height - 1, 0)}
                          fill={isCommon ? commonFill : softBg}
                          stroke={isCommon ? commonStroke : ownerColor}
                          strokeWidth={isCommon ? strokeWidth : '1.5'}
                        />

                        {!isCommon && (
                          <line
                            x1={coords.x + 0.5}
                            y1={coords.y + 1}
                            x2={coords.x + coords.width - 0.5}
                            y2={coords.y + 1}
                            stroke={ownerColor}
                            strokeWidth="3"
                          />
                        )}

                        <foreignObject
                          x={coords.x + 1}
                          y={coords.y + 3}
                          width={Math.max(coords.width - 2, 0)}
                          height={Math.max(coords.height - 5, 0)}
                        >
                          <div className="w-full h-full flex flex-col justify-between items-center text-[7px] text-slate-800 p-0.5 select-none leading-none text-center relative">
                            {!isCommon && owner && (
                              <div
                                className="absolute top-0 right-0 w-3 h-3 rounded-sm flex items-center justify-center text-[5.5px] font-bold text-white shadow-sm"
                                style={{ backgroundColor: owner.color }}
                              >
                                {owner.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            {isCommon ? (
                              <div className="flex-1 flex flex-col items-center justify-center py-0.5 gap-0.5 w-full">
                                <Icon className="w-3.5 h-3.5 text-slate-700 stroke-[1.75] shrink-0" />
                                <span className="font-bold text-slate-800 text-[6.5px] truncate w-full text-center">
                                  {el.name}
                                </span>
                              </div>
                            ) : (
                              <>
                                <span className={`font-bold text-slate-900 truncate w-full ${owner ? 'pr-3.5' : ''}`}>
                                  {el.name}
                                </span>
                                <span className="text-[6px] text-slate-500 truncate w-full">
                                  {label}
                                </span>
                              </>
                            )}
                            <span className="font-semibold bg-white/80 px-1 py-0.5 rounded border border-slate-200/50 text-[6.5px] shrink-0">
                              {el.grossM2} m²
                            </span>
                          </div>
                        </foreignObject>
                      </g>
                    );
                  })}

                  {/* Left Side Floor Elevation Tag (Bottom Kot) */}
                  <text
                    x={buildingLeft - 6}
                    y={y + fHeight + 2.5}
                    textAnchor="end"
                    className="text-[7px] font-bold fill-slate-500 font-display"
                  >
                    {formatKot(bottomKot)}m
                  </text>

                  {/* Left Side Floor Elevation Tag (Top Kot for the top floor only) */}
                  {fIdx === 0 && (
                    <text
                      x={buildingLeft - 6}
                      y={y + 2.5}
                      textAnchor="end"
                      className="text-[7px] font-bold fill-slate-500 font-display"
                    >
                      {formatKot(bottomKot + floor.heightMeter)}m
                    </text>
                  )}

                  {/* Right Side Floor Details */}
                  <text
                    x={buildingLeft + buildingWidth + 8}
                    y={y + fHeight / 2 - 4}
                    className="text-[8px] font-bold fill-slate-800 font-display"
                  >
                    {floor.name}
                  </text>
                  <text
                    x={buildingLeft + buildingWidth + 8}
                    y={y + fHeight / 2 + 3}
                    className="text-[6px] font-semibold fill-slate-500 font-display"
                  >
                    {floor.isBasement ? 'Bodrum' : 'Normal'} Kat • H: {(floor.heightMeter ?? 3.0).toFixed(2)}m • Kot: {formatKot(bottomKot)}
                  </text>
                  <text
                    x={buildingLeft + buildingWidth + 8}
                    y={y + fHeight / 2 + 10}
                    className="text-[6.5px] font-bold fill-slate-600 font-display"
                  >
                    Toplam: {floorTotalGross} m²
                  </text>
                </g>
              );
            })}

            {/* Duplex stair connections */}
            {(() => {
              return sortedFloors.flatMap(floor => 
                floor.elements.map(el => {
                  if (!el.linkedElementId) return null;
                  if (el.id > el.linkedElementId) return null; 

                  const partnerEl = sortedFloors.flatMap(f => f.elements).find(e => e.id === el.linkedElementId);
                  if (!partnerEl) return null;

                  const coordsA = elCoords[el.id];
                  const coordsB = elCoords[partnerEl.id];
                  if (!coordsA || !coordsB) return null;

                  const upperCoords = coordsA.y < coordsB.y ? coordsA : coordsB;
                  const lowerCoords = coordsA.y < coordsB.y ? coordsB : coordsA;

                  const stairWidth = 10;
                  const rectX = lowerCoords.width > 60
                    ? lowerCoords.x + lowerCoords.width - 15 - stairWidth
                    : (lowerCoords.x + lowerCoords.width / 2 - stairWidth / 2);
                  const rectY = upperCoords.y + upperCoords.height - 8;
                  const rectW = stairWidth;
                  const rectH = (lowerCoords.y + 8) - rectY;

                  const steps = [];
                  const stepGap = 3;
                  for (let sy = rectY + stepGap; sy < rectY + rectH - 1.5; sy += stepGap) {
                    steps.push(
                      <line
                        key={sy}
                        x1={rectX}
                        y1={sy}
                        x2={rectX + rectW}
                        y2={sy}
                        stroke="#475569"
                        strokeWidth="0.5"
                      />
                    );
                  }

                  return (
                    <g key={`stair-pdf-${el.id}`} className="pointer-events-none">
                      <rect
                        x={rectX}
                        y={rectY}
                        width={rectW}
                        height={rectH}
                        fill="#ffffff"
                        stroke="#475569"
                        strokeWidth="0.75"
                      />
                      {steps}
                    </g>
                  );
                })
              );
            })()}

            {/* Ground line (inclined custom path) */}
            <g>
              <path
                d={groundLinePoints.map((p, idx) => {
                  const x = 20 + (p.xPercent / 100) * (svgWidth - 40);
                  const y = groundY - p.yOffsetMeter * scale;
                  return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                }).join(' ')}
                stroke="#047857"
                strokeWidth="2"
                strokeDasharray="4,2"
                fill="none"
              />
              {/* Subtle filled area below ground path in PDF */}
              <path
                d={`
                  M 20,320
                  L 20,${groundY - groundLinePoints[0].yOffsetMeter * scale}
                  ${groundLinePoints.map((p) => {
                    const x = 20 + (p.xPercent / 100) * (svgWidth - 40);
                    const y = groundY - p.yOffsetMeter * scale;
                    return `L ${x} ${y}`;
                  }).join(' ')}
                  L ${svgWidth - 20},320
                  Z
                `}
                fill="#f8fafc"
                stroke="none"
                opacity="0.65"
              />
              {/* Text label for ZEMİN KOTU along the path */}
              <text
                x="30"
                y={groundY - groundLinePoints[0].yOffsetMeter * scale - 6}
                className="text-[8px] fill-emerald-800 font-bold font-display"
              >
                Zemin Kotu ({formatKot(groundLinePoints[0].yOffsetMeter)})
              </text>
            </g>
          </svg>
        </div>

        {/* Legend block at bottom */}
        <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">
            HAK SAHİPLERİ LEJANDI
          </h4>
          <div className="flex flex-wrap gap-4">
            {project.owners.map((owner) => (
              <div key={owner.id} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm text-xs">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: owner.color }} />
                <span className="font-bold text-slate-800 uppercase tracking-wide">
                  {owner.name} ({owner.name.charAt(0).toUpperCase()})
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {owner.type === 'contractor' ? 'Müteahhit' : owner.type === 'common' ? 'Ortak Alan' : 'Arsa Sahibi'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PdfFooter pageNumber={2} />
    </div>
  );
};
