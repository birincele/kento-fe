import React from "react";
import { Project, Floor, Unit } from "../types/project";
import { Home, ShoppingBag, Box, ArrowUpRight } from "lucide-react";

interface BuildingCanvasProps {
  project: Project;
  selectedUnitId: string | null;
  onSelectUnit: (unitId: string, floorId: string) => void;
}

export const BuildingCanvas: React.FC<BuildingCanvasProps> = ({
  project,
  selectedUnitId,
  onSelectUnit,
}) => {
  // Sort floors from top (highest order) to bottom (lowest order)
  const sortedFloors = [...project.floors].sort((a, b) => b.order - a.order);

  // SVG parameters
  const leftMargin = 160; // Space for floor name labels
  const unitWidth = 135;
  const unitHeight = 76;
  const gapX = 10;
  const gapY = 16;
  const roofHeight = 45;
  
  // Calculate dynamic heights and Y coordinates for each floor
  const floorHeights: number[] = [];
  const floorYPositions: number[] = [];
  
  let currentY = roofHeight;
  sortedFloors.forEach((floor) => {
    floorYPositions.push(currentY);
    const is2x2 = floor.units.length === 4;
    const h = is2x2 ? (2 * unitHeight + 6) : unitHeight;
    floorHeights.push(h);
    currentY += h + gapY;
  });

  const getFloorCols = (floor: Floor) => {
    if (floor.units.length === 4) return 2;
    return floor.units.length;
  };

  const maxCols = project.floors.length > 0
    ? Math.max(...project.floors.map(getFloorCols))
    : 1;

  const buildingWidth = maxCols * (unitWidth + gapX) - gapX;
  const svgWidth = leftMargin + buildingWidth + 40;
  const svgHeight = currentY + 30;

  // Render mini icons based on Unit Type in SVG coordinates
  const renderUnitIcon = (type: string, x: number, y: number) => {
    const color = "currentColor";
    const size = 14;
    switch (type) {
      case "shop":
        return (
          <path
            d="M6 2L3 6v12a2 2 0 002 2h14a2 2 0 002-2V6l-3-4H6z M3 6h18 M16 10a4 4 0 01-8 0"
            stroke={color}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`translate(${x}, ${y}) scale(${size / 24})`}
          />
        );
      case "storage":
        return (
          <path
            d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12"
            stroke={color}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`translate(${x}, ${y}) scale(${size / 24})`}
          />
        );
      case "roof":
        return (
          <path
            d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h3a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h3a1 1 0 001-1V10"
            stroke={color}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`translate(${x}, ${y}) scale(${size / 24})`}
          />
        );
      case "office":
        return (
          <path
            d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"
            stroke={color}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`translate(${x}, ${y}) scale(${size / 24})`}
          />
        );
      case "apartment":
      default:
        return (
          <path
            d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10"
            stroke={color}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`translate(${x}, ${y}) scale(${size / 24})`}
          />
        );
    }
  };

  const getTypeNameTurkish = (type: string) => {
    switch (type) {
      case "shop": return "Dükkan";
      case "storage": return "Depo";
      case "roof": return "Çatı Piyesi";
      case "office": return "Ofis";
      case "apartment":
      default: return "Daire";
    }
  };

  return (
    <div className="flex flex-col bg-slate-800/40 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-md shadow-xl text-slate-200">
      {/* Canvas Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-700/50 mb-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-wide">Bina Paylaşım Şeması</h2>
          <p className="text-xs text-slate-400">Bağımsız bölümlerin sahiplik dağılımı</p>
        </div>
        <div className="flex items-center space-x-4 text-xs">
          <div className="flex items-center space-x-1.5">
            <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-300 block"></span>
            <span className="text-slate-400">Arsa Sahibi</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3.5 h-3.5 rounded bg-indigo-600 border border-indigo-500 block"></span>
            <span className="text-slate-400">Müteahhit</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Area */}
      {project.floors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-slate-700 rounded-xl">
          <Home size={40} className="text-slate-600 mb-3 animate-pulse" />
          <p className="text-slate-400 text-sm">Henüz kat eklenmedi.</p>
          <p className="text-slate-600 text-xs mt-1">Sol panelden "Kat Ekle" butonu ile başlayın.</p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-700">
          <div className="min-w-[650px] flex justify-center">
            <svg 
              width={svgWidth} 
              height={svgHeight} 
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="select-none"
            >
              {/* Dynamic Roof Structure */}
              {sortedFloors.length > 0 && (
                <g>
                  {/* Draws a slanted architectural roof matching top floor units */}
                  {(() => {
                    const topFloor = sortedFloors[0];
                    const numCols = getFloorCols(topFloor);
                    const topFloorWidth = numCols * (unitWidth + gapX) - gapX;
                    const topStartX = leftMargin;
                    const topEndX = leftMargin + topFloorWidth;
                    
                    return (
                      <>
                        <polygon
                          points={`${topStartX - 10},${roofHeight} ${topStartX + topFloorWidth / 2},12 ${topEndX + 10},${roofHeight}`}
                          fill="#312e81"
                          stroke="#4f46e5"
                          strokeWidth="2.5"
                          opacity="0.85"
                        />
                        {/* Penthouse glass highlight */}
                        <polygon
                          points={`${topStartX + topFloorWidth / 2},16 ${topStartX + 10},${roofHeight - 4} ${topEndX - 10},${roofHeight - 4}`}
                          fill="url(#roof-gradient)"
                          opacity="0.2"
                        />
                      </>
                    );
                  })()}
                </g>
              )}

              {/* Define Gradients & Filters */}
              <defs>
                {/* Roof inner glass gradient */}
                <linearGradient id="roof-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
                </linearGradient>

                {/* Contractor unit background gradient */}
                <linearGradient id="contractor-gradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#4338ca" />
                </linearGradient>

                {/* Active glow filter */}
                <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Loop Floors */}
              {sortedFloors.map((floor, fIndex) => {
                const floorY = floorYPositions[fIndex];
                const floorVisualHeight = floorHeights[fIndex];
                const numCols = getFloorCols(floor);
                const floorUnitsWidth = numCols * (unitWidth + gapX) - gapX;
                
                return (
                  <g key={floor.id}>
                    {/* Floor Slab / Horizontal concrete line behind the cards */}
                    <rect
                      x={leftMargin - 15}
                      y={floorY + floorVisualHeight + 2}
                      width={floorUnitsWidth + 30}
                      height={4}
                      fill="#475569"
                      rx={2}
                      opacity="0.6"
                    />

                    {/* Floor Label Text */}
                    <text
                      x={leftMargin - 30}
                      y={floorY + floorVisualHeight / 2}
                      fill="#94a3b8"
                      className="text-xs font-bold font-sans tracking-wide"
                      textAnchor="end"
                      dominantBaseline="middle"
                    >
                      {floor.name}
                    </text>

                    {/* Floor indicator connector dot */}
                    <circle
                      cx={leftMargin - 15}
                      cy={floorY + floorVisualHeight / 2}
                      r={3}
                      fill="#6366f1"
                    />

                    {/* Loop Units inside this Floor */}
                    {floor.units.map((unit, uIndex) => {
                      const is2x2 = floor.units.length === 4;
                      let unitX = leftMargin + uIndex * (unitWidth + gapX);
                      let unitY = floorY;
                      
                      if (is2x2) {
                        const col = uIndex % 2;
                        const row = Math.floor(uIndex / 2);
                        unitX = leftMargin + col * (unitWidth + gapX);
                        unitY = floorY + row * (unitHeight + 6);
                      }
                      
                      const isSelected = selectedUnitId === unit.id;
                      const isContractor = unit.owner === "contractor";
                      
                      return (
                        <g 
                          key={unit.id}
                          className="cursor-pointer"
                          onClick={() => onSelectUnit(unit.id, floor.id)}
                        >
                          {/* Unit Card Outer Rect */}
                          <rect
                            x={unitX}
                            y={unitY}
                            width={unitWidth}
                            height={unitHeight}
                            rx={8}
                            ry={8}
                            fill={
                              isContractor 
                                ? "url(#contractor-gradient)" 
                                : "#f1f5f9"
                            }
                            stroke={
                              isSelected 
                                ? "#38bdf8" 
                                : isContractor 
                                  ? "#4f46e5" 
                                  : "#cbd5e1"
                            }
                            strokeWidth={isSelected ? 3 : 1.5}
                            filter={isSelected ? "url(#neon-glow)" : undefined}
                            className="transition-all duration-200 hover:opacity-95"
                          />

                          {/* Unit Number Label (large) */}
                          <text
                            x={unitX + 16}
                            y={unitY + 28}
                            fill={isContractor ? "#ffffff" : "#0f172a"}
                            className="text-lg font-extrabold font-sans"
                            dominantBaseline="central"
                          >
                            {unit.no}
                          </text>

                          {/* Ownership Tag Badge */}
                          <rect
                            x={unitX + unitWidth - 36}
                            y={unitY + 12}
                            width={24}
                            height={16}
                            rx={4}
                            fill={isContractor ? "#4338ca" : "#e2e8f0"}
                            stroke={isContractor ? "#6366f1" : "#94a3b8"}
                            strokeWidth={0.5}
                          />
                          <text
                            x={unitX + unitWidth - 24}
                            y={unitY + 20}
                            fill={isContractor ? "#e0e7ff" : "#475569"}
                            className="text-[9px] font-extrabold font-sans"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {isContractor ? "M" : "A"}
                          </text>

                          {/* Unit Type Icon Wrapper */}
                          <g 
                            fill={isContractor ? "#c7d2fe" : "#64748b"}
                            stroke={isContractor ? "#c7d2fe" : "#64748b"}
                          >
                            {renderUnitIcon(unit.type, unitX + 16, unitY + 48)}
                          </g>

                          {/* Unit Type Text */}
                          <text
                            x={unitX + 36}
                            y={unitY + 55}
                            fill={isContractor ? "#c7d2fe" : "#64748b"}
                            className="text-[10px] font-sans font-semibold"
                            dominantBaseline="central"
                          >
                            {getTypeNameTurkish(unit.type)}
                          </text>

                          {/* Area (m²) Text */}
                          <text
                            x={unitX + unitWidth - 14}
                            y={unitY + 55}
                            fill={isContractor ? "#ffffff" : "#1e293b"}
                            className="text-xs font-bold font-sans"
                            textAnchor="end"
                            dominantBaseline="central"
                          >
                            {unit.area} m²
                          </text>

                          {/* Indicator for Selected Unit */}
                          {isSelected && (
                            <circle
                              cx={unitX + 6}
                              cy={unitY + 6}
                              r={3}
                              fill="#0ea5e9"
                            />
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Foundation Slab / Ground Shadow */}
              {sortedFloors.length > 0 && (
                <rect
                  x={leftMargin - 30}
                  y={currentY - 5}
                  width={maxCols * (unitWidth + gapX) + 60}
                  height={8}
                  fill="#1e293b"
                  rx={4}
                />
              )}
            </svg>
          </div>
        </div>
      )}

      {/* Helpful Interactive Instructions */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-700/30">
        <span className="flex items-center">
          <ArrowUpRight size={14} className="mr-1 text-slate-400" />
          Herhangi bir bölüme tıklayarak detaylarını sağ panelden düzenleyin.
        </span>
        <span className="font-semibold text-indigo-400">
          M: Müteahhit | A: Arsa Sahibi
        </span>
      </div>
    </div>
  );
};
