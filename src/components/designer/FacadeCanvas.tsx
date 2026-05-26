import React from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { FacadeTheme } from '../../types/project';
import { Palette, Layout, Droplet, PaintBucket } from 'lucide-react';

const THEMES: { id: FacadeTheme; name: string }[] = [
  { id: 'modern', name: 'Modern' },
  { id: 'minimal', name: 'Minimal' },
  { id: 'classic', name: 'Klasik' },
  { id: 'glass-balcony', name: 'Cam Balkonlu' },
  { id: 'commercial', name: 'Ticari' },
  { id: 'luxury', name: 'Lüks Residence' },
];

export const FacadeCanvas: React.FC = () => {
  const { project, updateFacadeConfig } = useOfferDesignerStore();

  if (!project) return null;

  const config = project.facadeConfig || {
    theme: 'modern',
    colors: {
      main: '#f1f5f9',
      balcony: '#334155',
      glass: '#38bdf8',
      ground: '#94a3b8'
    }
  };

  const { theme, colors } = config;

  const floors = project.floors;
  const aboveGroundFloors = floors.filter(f => !f.isBasement && f.level >= 0).sort((a, b) => a.level - b.level);
  const totalAboveGround = aboveGroundFloors.length;
  
  // Base SVG Dimensions
  const buildingWidth = 320;
  const roofHeight = theme === 'classic' || theme === 'modern' ? 60 : 20;
  const SCALE = 20; // pixels per meter
  
  const bottomKots: Record<string, number> = {};
  const topKots: Record<string, number> = {};
  
  let currentBottom = 0;
  aboveGroundFloors.forEach(f => {
    bottomKots[f.id] = currentBottom;
    topKots[f.id] = currentBottom + (f.heightMeter ?? 3.0);
    currentBottom = topKots[f.id];
  });
  
  const totalAboveGroundHeight = currentBottom * SCALE;
  const canvasWidth = 840;
  const canvasHeight = roofHeight + totalAboveGroundHeight + 120;
  const buildingLeft = (canvasWidth - buildingWidth) / 2;
  const groundY = roofHeight + totalAboveGroundHeight;

  const handleColorChange = (key: keyof typeof colors, value: string) => {
    updateFacadeConfig({
      colors: { ...colors, [key]: value }
    });
  };

  const renderFloor = (level: number, y: number, height: number, isGround: boolean) => {
    const isCommercial = theme === 'commercial';
    const isLuxury = theme === 'luxury';
    
    return (
      <g key={`floor-${level}`}>
        {/* Main Wall */}
        <rect
          x={buildingLeft}
          y={y}
          width={buildingWidth}
          height={height}
          fill={isGround ? colors.ground : colors.main}
          stroke="rgba(0,0,0,0.1)"
          strokeWidth="1"
        />
        
        {/* Floor separation line */}
        <line
          x1={buildingLeft}
          y1={y + height}
          x2={buildingLeft + buildingWidth}
          y2={y + height}
          stroke="rgba(0,0,0,0.15)"
          strokeWidth={isLuxury ? "2" : "1"}
        />

        {/* Windows and Balconies based on theme */}
        {theme === 'modern' && (
          <g>
            {/* Windows */}
            <rect x={buildingLeft + 20} y={y + 10} width={80} height={height - 20} fill={colors.glass} opacity="0.8" rx="2" />
            <rect x={buildingLeft + 120} y={y + 10} width={60} height={height - 20} fill={colors.glass} opacity="0.8" rx="2" />
            <rect x={buildingLeft + 220} y={y + 10} width={80} height={height - 20} fill={colors.glass} opacity="0.8" rx="2" />
            {/* Asymmetric Balcony */}
            {!isGround && level % 2 === 0 && (
              <rect x={buildingLeft + 10} y={y + height - 15} width={100} height={15} fill={colors.balcony} rx="1" />
            )}
            {!isGround && level % 2 !== 0 && (
              <rect x={buildingLeft + 210} y={y + height - 15} width={100} height={15} fill={colors.balcony} rx="1" />
            )}
          </g>
        )}

        {theme === 'minimal' && (
          <g>
            <rect x={buildingLeft + 40} y={y + 15} width={40} height={height - 30} fill={colors.glass} opacity="0.7" rx="0" />
            <rect x={buildingLeft + 140} y={y + 15} width={40} height={height - 30} fill={colors.glass} opacity="0.7" rx="0" />
            <rect x={buildingLeft + 240} y={y + 15} width={40} height={height - 30} fill={colors.glass} opacity="0.7" rx="0" />
          </g>
        )}

        {theme === 'classic' && (
          <g>
            <rect x={buildingLeft + 30} y={y + 15} width={50} height={height - 25} fill={colors.glass} opacity="0.85" rx="4" />
            <rect x={buildingLeft + 135} y={y + 15} width={50} height={height - 25} fill={colors.glass} opacity="0.85" rx="4" />
            <rect x={buildingLeft + 240} y={y + 15} width={50} height={height - 25} fill={colors.glass} opacity="0.85" rx="4" />
            
            {/* Window frames */}
            <rect x={buildingLeft + 30} y={y + 15} width={50} height={height - 25} fill="none" stroke="#fff" strokeWidth="2" rx="4" />
            <rect x={buildingLeft + 135} y={y + 15} width={50} height={height - 25} fill="none" stroke="#fff" strokeWidth="2" rx="4" />
            <rect x={buildingLeft + 240} y={y + 15} width={50} height={height - 25} fill="none" stroke="#fff" strokeWidth="2" rx="4" />
            
            {/* French Balconies */}
            {!isGround && (
              <>
                <line x1={buildingLeft + 25} y1={y + height - 10} x2={buildingLeft + 85} y2={y + height - 10} stroke={colors.balcony} strokeWidth="3" />
                <line x1={buildingLeft + 130} y1={y + height - 10} x2={buildingLeft + 190} y2={y + height - 10} stroke={colors.balcony} strokeWidth="3" />
                <line x1={buildingLeft + 235} y1={y + height - 10} x2={buildingLeft + 295} y2={y + height - 10} stroke={colors.balcony} strokeWidth="3" />
              </>
            )}
          </g>
        )}

        {theme === 'glass-balcony' && (
          <g>
            <rect x={buildingLeft + 20} y={y + 5} width={120} height={height - 10} fill={colors.glass} opacity="0.9" />
            <rect x={buildingLeft + 180} y={y + 5} width={120} height={height - 10} fill={colors.glass} opacity="0.9" />
            
            {!isGround && (
              <rect x={buildingLeft - 5} y={y + height - 25} width={buildingWidth + 10} height={25} fill={colors.glass} opacity="0.6" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
            )}
            {!isGround && (
               <line x1={buildingLeft - 5} y1={y + height - 25} x2={buildingLeft + buildingWidth + 5} y2={y + height - 25} stroke={colors.balcony} strokeWidth="2" />
            )}
          </g>
        )}

        {theme === 'commercial' && (
          <g>
            {/* Continuous horizontal windows */}
            <rect x={buildingLeft} y={y + 5} width={buildingWidth} height={height - 15} fill={colors.glass} opacity="0.9" />
            {/* Vertical mullions */}
            {Array.from({ length: 15 }).map((_, i) => (
              <line key={i} x1={buildingLeft + i * 21.3} y1={y + 5} x2={buildingLeft + i * 21.3} y2={y + height - 10} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            ))}
          </g>
        )}

        {theme === 'luxury' && (
          <g>
            <rect x={buildingLeft + 15} y={y + 5} width={130} height={height - 5} fill={colors.glass} opacity="0.9" />
            <rect x={buildingLeft + 175} y={y + 5} width={130} height={height - 5} fill={colors.glass} opacity="0.9" />
            {/* Wood/Metal Accent panel */}
            <rect x={buildingLeft + 145} y={y} width={30} height={height} fill={colors.balcony} opacity="0.9" />
            
            {!isGround && (
              <>
                <rect x={buildingLeft + 5} y={y + height - 20} width={150} height={20} fill="rgba(0,0,0,0.4)" />
                <rect x={buildingLeft + 165} y={y + height - 20} width={150} height={20} fill="rgba(0,0,0,0.4)" />
                <line x1={buildingLeft + 5} y1={y + height - 20} x2={buildingLeft + 155} y2={y + height - 20} stroke={colors.main} strokeWidth="2" />
                <line x1={buildingLeft + 165} y1={y + height - 20} x2={buildingLeft + 315} y2={y + height - 20} stroke={colors.main} strokeWidth="2" />
              </>
            )}
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* LEFT: Controls */}
      <div className="w-full lg:w-64 shrink-0 space-y-6">
        
        {/* Theme Selector */}
        <div className="bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-4">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-brand-sand-100">
            <Layout className="w-4 h-4 text-brand-navy-500" />
            <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-wider">
              Cephe Stili
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => updateFacadeConfig({ theme: t.id })}
                className={`px-2 py-2 text-[10px] font-bold rounded-lg border transition-all ${
                  theme === t.id 
                    ? 'bg-brand-navy-950 text-white border-brand-navy-950 shadow-md'
                    : 'bg-brand-sand-50/50 text-brand-navy-600 border-brand-sand-200 hover:border-brand-navy-300 hover:bg-brand-sand-100'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Color Customization */}
        <div className="bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-4">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-brand-sand-100">
            <Palette className="w-4 h-4 text-brand-navy-500" />
            <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-wider">
              Cephe Renkleri
            </h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-brand-navy-700 flex items-center gap-1.5">
                <PaintBucket className="w-3 h-3" /> Ana Cephe
              </label>
              <input 
                type="color" 
                value={colors.main} 
                onChange={(e) => handleColorChange('main', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 p-0"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-brand-navy-700 flex items-center gap-1.5">
                <PaintBucket className="w-3 h-3" /> Balkon/Detay
              </label>
              <input 
                type="color" 
                value={colors.balcony} 
                onChange={(e) => handleColorChange('balcony', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 p-0"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-brand-navy-700 flex items-center gap-1.5">
                <Droplet className="w-3 h-3" /> Cam Rengi
              </label>
              <input 
                type="color" 
                value={colors.glass} 
                onChange={(e) => handleColorChange('glass', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 p-0"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-brand-navy-700 flex items-center gap-1.5">
                <PaintBucket className="w-3 h-3" /> Zemin Kat
              </label>
              <input 
                type="color" 
                value={colors.ground} 
                onChange={(e) => handleColorChange('ground', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 p-0"
              />
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: SVG Canvas */}
      <div className="flex-1 overflow-hidden flex flex-col items-center">
        <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 border-b border-brand-sand-100 pb-3">
          <div>
            <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-widest select-none">
              Cephe Önizleme / Pafta G-102
            </h3>
            <p className="text-[10px] text-brand-navy-400 font-semibold mt-0.5 select-none">
              Müşteriye sunum için tasarlanmış şematik 2D cephe görünümü.
            </p>
          </div>
        </div>

        <div className="w-full overflow-x-auto py-2 flex justify-center no-scrollbar scrollbar-none">
          <svg
            width={canvasWidth}
            height={canvasHeight}
            viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
            className="bg-sky-50/50 border border-brand-sand-200/70 rounded-2xl shrink-0 shadow-inner"
          >
            <defs>
              <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="100%" stopColor="#f8fafc" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#skyGrad)" />
            
            {/* Ground Line */}
            <line x1="0" y1={groundY} x2={canvasWidth} y2={groundY} stroke="#94a3b8" strokeWidth="2" />
            <rect x="0" y={groundY} width={canvasWidth} height={canvasHeight - groundY} fill="#e2e8f0" opacity="0.5" />
            
            {/* Empty State */}
            {totalAboveGround === 0 ? (
              <text x={canvasWidth / 2} y={canvasHeight / 2} textAnchor="middle" className="text-xs font-bold fill-brand-navy-400">
                Kat bulunamadı. Lütfen Şematik Kesit alanından kat ekleyin.
              </text>
            ) : (
              <g>
                {/* Roof */}
                {theme === 'classic' || theme === 'modern' ? (
                  <polygon
                    points={`${buildingLeft - 10},${roofHeight} ${canvasWidth / 2},10 ${buildingLeft + buildingWidth + 10},${roofHeight}`}
                    fill={colors.balcony}
                    stroke="rgba(0,0,0,0.2)"
                    strokeWidth="1"
                  />
                ) : (
                  <rect
                    x={buildingLeft - 5}
                    y={roofHeight - 10}
                    width={buildingWidth + 10}
                    height={10}
                    fill={colors.balcony}
                    stroke="rgba(0,0,0,0.2)"
                  />
                )}

                {/* Above Ground Floors (highest level first) */}
                {aboveGroundFloors.slice().reverse().map((floor) => {
                  const y = groundY - topKots[floor.id] * SCALE;
                  const h = (floor.heightMeter ?? 3.0) * SCALE;
                  const isGround = floor.level === 0;
                  return renderFloor(floor.level, y, h, isGround);
                })}
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
