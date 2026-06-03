import React from "react";
import { Unit, UnitType, OwnershipType } from "../types/project";
import { Edit3, Home, ShoppingBag, Box, ShieldAlert, Sparkles, LayoutGrid, Briefcase } from "lucide-react";

interface UnitEditorPanelProps {
  selectedUnit: Unit | null;
  selectedFloorName: string | null;
  onUpdateUnit: (unitId: string, fields: Partial<Unit>) => void;
}

const TYPE_OPTIONS: { id: UnitType; label: string; icon: React.ReactNode }[] = [
  { id: "apartment", label: "Daire", icon: <Home size={16} /> },
  { id: "shop", label: "Dükkan", icon: <ShoppingBag size={16} /> },
  { id: "roof", label: "Çatı Piyesi", icon: <Sparkles size={16} /> },
  { id: "storage", label: "Depo", icon: <Box size={16} /> },
  { id: "office", label: "Ofis", icon: <Briefcase size={16} /> },
];

export const UnitEditorPanel: React.FC<UnitEditorPanelProps> = ({
  selectedUnit,
  selectedFloorName,
  onUpdateUnit,
}) => {
  if (!selectedUnit) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-md shadow-xl text-center">
        <div className="p-4 bg-slate-700/30 text-slate-500 rounded-full mb-4 animate-bounce">
          <LayoutGrid size={32} />
        </div>
        <h3 className="text-base font-bold text-white mb-2">Bölüm Seçilmedi</h3>
        <p className="text-xs text-slate-400 max-w-[200px] leading-relaxed">
          Detayları görüntülemek ve m² / sahiplik oranlarını düzenlemek için bina şemasından bir bölüme tıklayın.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-5 bg-slate-800/60 border border-slate-700/60 rounded-2xl p-5 backdrop-blur-md shadow-xl text-slate-200">
      {/* Editor Header */}
      <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-700/50">
        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
          <Edit3 size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-wide">
            Bölüm {selectedUnit.no} Düzenle
          </h2>
          <p className="text-xs text-slate-400">
            {selectedFloorName || "Seçili Kat"} / Bağımsız Bölüm
          </p>
        </div>
      </div>

      {/* Inputs Form */}
      <div className="space-y-4">
        {/* No */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Daire / Bölüm Numarası</label>
          <input
            type="text"
            value={selectedUnit.no}
            onChange={(e) => onUpdateUnit(selectedUnit.id, { no: e.target.value })}
            className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
        </div>

        {/* Section Type Selector Buttons */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">Bağımsız Bölüm Tipi</label>
          <div className="grid grid-cols-2 gap-2">
            {TYPE_OPTIONS.map((opt) => {
              const isActive = selectedUnit.type === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => onUpdateUnit(selectedUnit.id, { type: opt.id })}
                  className={`flex items-center space-x-2 p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-indigo-600/25 border-indigo-500 text-white shadow-indigo-500/10"
                      : "bg-slate-900/50 border-slate-700/60 hover:bg-slate-700/30 text-slate-350"
                  }`}
                >
                  <span className={isActive ? "text-indigo-400" : "text-slate-500"}>
                    {opt.icon}
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Area Input */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Bölüm Net Alanı (m²)
          </label>
          <div className="relative rounded-lg shadow-sm">
            <input
              type="number"
              min="1"
              max="1000"
              value={selectedUnit.area || ""}
              onChange={(e) => onUpdateUnit(selectedUnit.id, { area: Number(e.target.value) || 0 })}
              className="w-full bg-slate-900/80 border border-slate-700 rounded-lg pl-3 pr-12 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              placeholder="0"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className="text-slate-400 text-xs font-bold">m²</span>
            </div>
          </div>
        </div>

        {/* Ownership Toggle Pills */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">
            Hak Sahipliği Paylaşımı
          </label>
          <div className="flex bg-slate-900/80 border border-slate-700/60 rounded-xl p-1">
            <button
              onClick={() => onUpdateUnit(selectedUnit.id, { owner: "landowner" })}
              className={`flex-1 flex justify-center items-center py-2.5 rounded-lg text-xs font-bold transition-all ${
                selectedUnit.owner === "landowner"
                  ? "bg-slate-100 text-slate-950 font-extrabold shadow-sm"
                  : "text-slate-450 hover:text-slate-200"
              }`}
            >
              Arsa Sahibi
            </button>
            <button
              onClick={() => onUpdateUnit(selectedUnit.id, { owner: "contractor" })}
              className={`flex-1 flex justify-center items-center py-2.5 rounded-lg text-xs font-bold transition-all ${
                selectedUnit.owner === "contractor"
                  ? "bg-indigo-600 text-white font-extrabold shadow-indigo-500/10 shadow-md"
                  : "text-slate-450 hover:text-indigo-400"
              }`}
            >
              Müteahhit
            </button>
          </div>
        </div>
      </div>

      {/* Warning Tip */}
      <div className="flex space-x-2.5 bg-slate-900/35 border border-slate-700/40 rounded-xl p-3 text-[11px] text-slate-400 leading-relaxed mt-2">
        <ShieldAlert size={16} className="text-indigo-400 shrink-0 mt-0.5" />
        <span>
          Burada yaptığınız değişiklikler bina şemasına anında yansır, toplam hak sahipliği oranlarını otomatik olarak yeniden hesaplar.
        </span>
      </div>
    </div>
  );
};
