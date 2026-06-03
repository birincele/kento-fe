import React from "react";
import { Project, Floor } from "../types/project";
import { TEMPLATE_OPTIONS } from "../utils/templates";
import { Settings, Plus, Copy, Trash2, Home, Link } from "lucide-react";

interface ProjectSettingsPanelProps {
  project: Project;
  selectedFloorId: string | null;
  onUpdateProject: (fields: Partial<Project>) => void;
  onTemplateChange: (templateId: string) => void;
  onSelectFloor: (floorId: string) => void;
  onAddFloor: () => void;
  onCopyFloor: (floorId: string) => void;
  onDeleteFloor: (floorId: string) => void;
  onUpdateFloorUnitsCount: (floorId: string, count: number) => void;
}

export const ProjectSettingsPanel: React.FC<ProjectSettingsPanelProps> = ({
  project,
  selectedFloorId,
  onUpdateProject,
  onTemplateChange,
  onSelectFloor,
  onAddFloor,
  onCopyFloor,
  onDeleteFloor,
  onUpdateFloorUnitsCount,
}) => {
  return (
    <div className="flex flex-col space-y-6 bg-slate-800/60 border border-slate-700/60 rounded-2xl p-5 backdrop-blur-md shadow-xl text-slate-200">
      {/* Header */}
      <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-700/50">
        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
          <Settings size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-wide">Proje Ayarları</h2>
          <p className="text-xs text-slate-400">Şablon ve künye detayları</p>
        </div>
      </div>

      {/* Proje Künyesi */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Proje Künyesi</h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Proje Adı</label>
            <input
              type="text"
              value={project.name}
              onChange={(e) => onUpdateProject({ name: e.target.value })}
              className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              placeholder="Örn: Kentiva Plaza Kentsel Dönüşüm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Müteahhit Firma</label>
              <input
                type="text"
                value={project.contractorName}
                onChange={(e) => onUpdateProject({ contractorName: e.target.value })}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Arsa Sahibi (Temsilci)</label>
              <input
                type="text"
                value={project.landOwnerName}
                onChange={(e) => onUpdateProject({ landOwnerName: e.target.value })}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Firma Adı</label>
              <input
                type="text"
                value={project.companyName}
                onChange={(e) => onUpdateProject({ companyName: e.target.value })}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center">
                <Link size={12} className="mr-1" /> Logo URL
              </label>
              <input
                type="text"
                value={project.companyLogoUrl || ""}
                onChange={(e) => onUpdateProject({ companyLogoUrl: e.target.value })}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors text-ellipsis"
                placeholder="Örn: https://example.com/logo.png"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hazır Bina Şablonları */}
      <div className="space-y-3 pt-4 border-t border-slate-700/40">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Hazır Bina Şablonu</h3>
        <div className="grid grid-cols-1 gap-2">
          {TEMPLATE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onTemplateChange(opt.id)}
              className={`flex flex-col text-left p-3 rounded-xl border transition-all ${
                project.templateType === opt.id
                  ? "bg-indigo-600/25 border-indigo-500 text-white shadow-indigo-500/5 shadow-md"
                  : "bg-slate-900/50 border-slate-700/60 hover:bg-slate-700/35 hover:border-slate-600 text-slate-300"
              }`}
            >
              <span className="text-sm font-semibold">{opt.name}</span>
              <span className="text-xs text-slate-400 mt-1">{opt.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Kat ve Blok Yönetimi */}
      <div className="space-y-3 pt-4 border-t border-slate-700/40 flex-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Kat Düzeni</h3>
          <button
            onClick={onAddFloor}
            className="flex items-center space-x-1 text-xs font-bold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 hover:text-indigo-300 px-2 py-1 rounded-md transition-all"
          >
            <Plus size={14} />
            <span>Kat Ekle</span>
          </button>
        </div>

        <div className="max-h-[220px] overflow-y-auto pr-1 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700">
          {[...project.floors]
            .sort((a, b) => b.order - a.order) // Sort from top floor to basement
            .map((floor) => {
              const isSelected = selectedFloorId === floor.id;
              return (
                <div
                  key={floor.id}
                  className={`flex flex-col rounded-lg border transition-all ${
                    isSelected
                      ? "bg-slate-700/40 border-slate-500 text-white font-medium"
                      : "bg-slate-900/30 border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-300"
                  }`}
                >
                  {/* Floor Header Click Target */}
                  <div
                    onClick={() => onSelectFloor(floor.id)}
                    className="flex items-center justify-between p-2.5 cursor-pointer w-full"
                  >
                    <div className="flex items-center space-x-2">
                      <Home size={14} className={isSelected ? "text-indigo-400" : "text-slate-500"} />
                      <span className="text-xs">{floor.name}</span>
                      <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full border border-slate-700">
                        {floor.units.length} Bölüm
                      </span>
                    </div>
                  </div>

                  {/* Floor Controls Drawer */}
                  {isSelected && (
                    <div 
                      className="px-2.5 pb-2.5 mt-0.5 border-t border-slate-700/50 pt-2 flex items-center justify-between w-full" 
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[10px] text-slate-400 font-semibold">Bölüm Sayısı:</span>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={floor.units.length}
                          onChange={(e) => {
                            const val = Math.max(1, Math.min(10, Number(e.target.value) || 1));
                            onUpdateFloorUnitsCount(floor.id, val);
                          }}
                          className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <button
                          title="Katı Kopyala"
                          onClick={() => onCopyFloor(floor.id)}
                          className="p-1 hover:bg-slate-600 rounded text-slate-300 hover:text-white transition-colors"
                        >
                          <Copy size={12} />
                        </button>
                        <button
                          title="Katı Sil"
                          disabled={project.floors.length <= 1}
                          onClick={() => onDeleteFloor(floor.id)}
                          className="p-1 hover:bg-red-500/20 rounded text-slate-400 hover:text-red-400 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
