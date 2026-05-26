import React from 'react';
import { Project, ElementType } from '../../../types/project';
import { normalizeElementWidths } from '../../../utils/calculations';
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
  // Sort floors: top floors first, basement last (level descending)
  const sortedFloors = [...project.floors].sort((a, b) => b.level - a.level);
  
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
  });

  // SVG dimensions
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
            {/* Elegant Background Grid Lines */}
            <g opacity="0.1">
              <line x1={buildingLeft} y1="20" x2={buildingLeft} y2={svgHeight - 20} stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
              <line x1={buildingLeft + buildingWidth} y1="20" x2={buildingLeft + buildingWidth} y2={svgHeight - 20} stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
            </g>

            {/* Roof Representation */}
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
            </g>

            {/* Building Frame */}
            <rect
              x={buildingLeft}
              y={buildingTopY}
              width={buildingWidth}
              height={availableHeight}
              fill="none"
              stroke="#475569"
              strokeWidth="1.5"
            />

            {/* Render each floor row */}
            {sortedFloors.map((floor, fIdx) => {
              const y = groundY - topKots[floor.id] * scale;
              const h = (floor.heightMeter ?? 3.0) * scale;
              const fHeight = h - 3; // gap between floors
              const bottomKot = bottomKots[floor.id];
              const elWidths = normalizeElementWidths(floor.elements, buildingWidth, 45);
              let curX = buildingLeft;

              // Calculate floor total area
              const floorTotalGross = floor.elements.reduce((sum, el) => sum + el.grossM2, 0);

              return (
                <g key={floor.id}>
                  {/* Floor Outer box */}
                  <rect
                    x={buildingLeft}
                    y={y}
                    width={buildingWidth}
                    height={fHeight}
                    fill={floor.isBasement ? '#f8fafc' : '#ffffff'}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />

                  {/* Render Elements inside floor */}
                  {floor.elements.map((el, elIdx) => {
                    const w = elWidths[elIdx];
                    const xVal = curX;
                    curX += w;

                    const owner = project.owners.find(o => o.id === el.ownerId);
                    const isCommon = COMMON_AREA_TYPES.has(el.type) || el.ownerId === 'common' || owner?.type === 'common';
                    
                    // Soft color styling
                    const ownerColor = owner?.color || '#cbd5e1';
                    const softBg = getSoftRgba(ownerColor, 0.12);
                    const label = getElementLabel(el.type);
                    const Icon = getElementIcon(el.type);

                    return (
                      <g key={el.id}>
                        {/* Element box */}
                        <rect
                          x={xVal + 0.5}
                          y={y + 0.5}
                          width={Math.max(w - 1, 0)}
                          height={Math.max(fHeight - 1, 0)}
                          fill={isCommon ? '#f1f5f9' : softBg}
                          stroke={isCommon ? '#cbd5e1' : ownerColor}
                          strokeWidth={isCommon ? '0.75' : '1.5'}
                        />

                        {/* Top bar for owner color */}
                        {!isCommon && (
                          <line
                            x1={xVal + 0.5}
                            y1={y + 1}
                            x2={xVal + w - 0.5}
                            y2={y + 1}
                            stroke={ownerColor}
                            strokeWidth="3"
                          />
                        )}

                        {/* Text and labels */}
                        <foreignObject
                          x={xVal + 1}
                          y={y + 3}
                          width={Math.max(w - 2, 0)}
                          height={Math.max(fHeight - 5, 0)}
                        >
                          <div className="w-full h-full flex flex-col justify-between items-center text-[7px] text-slate-800 p-0.5 select-none leading-none text-center">
                            {isCommon ? (
                              <div className="flex-1 flex items-center justify-center py-0.5">
                                <Icon className="w-3.5 h-3.5 text-slate-500 stroke-[1.75]" />
                              </div>
                            ) : (
                              <>
                                <span className="font-bold text-slate-900 truncate w-full">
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
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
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
