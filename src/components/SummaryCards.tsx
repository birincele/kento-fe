import React from "react";
import { ProjectStats } from "../utils/calculations";
import { Maximize2, User, Building2, LayoutGrid } from "lucide-react";

interface SummaryCardsProps {
  stats: ProjectStats;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Total Area */}
      <div className="relative overflow-hidden bg-slate-800/80 backdrop-blur-md border border-slate-700/60 rounded-xl p-5 shadow-lg transition-all duration-300 hover:shadow-indigo-500/10 hover:border-slate-600">
        <div className="absolute top-0 right-0 p-3 text-indigo-500/10 dark:text-indigo-400/10">
          <Maximize2 size={72} className="stroke-[1.5]" />
        </div>
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Maximize2 size={20} />
          </div>
          <span className="text-sm font-medium text-slate-400">Toplam İnşaat Alanı</span>
        </div>
        <div className="mt-4 flex items-baseline">
          <span className="text-3xl font-extrabold text-white tracking-tight">
            {stats.totalArea.toLocaleString("tr-TR")}
          </span>
          <span className="ml-1.5 text-lg font-semibold text-indigo-400">m²</span>
        </div>
        <p className="mt-2 text-xs text-slate-500">Tüm katlar ve bağımsız bölümler toplamı</p>
      </div>

      {/* Landowner Area */}
      <div className="relative overflow-hidden bg-slate-800/80 backdrop-blur-md border border-slate-700/60 rounded-xl p-5 shadow-lg transition-all duration-300 hover:shadow-slate-500/10 hover:border-slate-600">
        <div className="absolute top-0 right-0 p-3 text-slate-500/10">
          <User size={72} className="stroke-[1.5]" />
        </div>
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-slate-700/30 text-slate-300 rounded-lg">
            <User size={20} />
          </div>
          <span className="text-sm font-medium text-slate-400">Arsa Sahibi Payı</span>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <span className="text-3xl font-extrabold text-white tracking-tight">
              {stats.landownerArea.toLocaleString("tr-TR")}
            </span>
            <span className="ml-1 text-lg font-semibold text-slate-400">m²</span>
          </div>
          <div className="px-2.5 py-1 bg-slate-700/50 text-slate-200 text-xs font-bold rounded-full">
            % {stats.landownerRatio}
          </div>
        </div>
        <div className="mt-3 w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-slate-400 h-full rounded-full transition-all duration-500" 
            style={{ width: `${stats.landownerRatio}%` }}
          />
        </div>
      </div>

      {/* Contractor Area */}
      <div className="relative overflow-hidden bg-slate-800/80 backdrop-blur-md border border-slate-700/60 rounded-xl p-5 shadow-lg transition-all duration-300 hover:shadow-violet-500/10 hover:border-indigo-500/50">
        <div className="absolute top-0 right-0 p-3 text-indigo-500/10">
          <Building2 size={72} className="stroke-[1.5]" />
        </div>
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-lg">
            <Building2 size={20} />
          </div>
          <span className="text-sm font-medium text-slate-400">Müteahhit Payı</span>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <span className="text-3xl font-extrabold text-indigo-300 tracking-tight">
              {stats.contractorArea.toLocaleString("tr-TR")}
            </span>
            <span className="ml-1 text-lg font-semibold text-indigo-400">m²</span>
          </div>
          <div className="px-2.5 py-1 bg-indigo-600/30 text-indigo-300 text-xs font-bold rounded-full border border-indigo-500/30">
            % {stats.contractorRatio}
          </div>
        </div>
        <div className="mt-3 w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
            style={{ width: `${stats.contractorRatio}%` }}
          />
        </div>
      </div>

      {/* Total Sections */}
      <div className="relative overflow-hidden bg-slate-800/80 backdrop-blur-md border border-slate-700/60 rounded-xl p-5 shadow-lg transition-all duration-300 hover:shadow-emerald-500/10 hover:border-slate-600">
        <div className="absolute top-0 right-0 p-3 text-emerald-500/10">
          <LayoutGrid size={72} className="stroke-[1.5]" />
        </div>
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <LayoutGrid size={20} />
          </div>
          <span className="text-sm font-medium text-slate-400">Bölüm Sayısı</span>
        </div>
        <div className="mt-4 flex items-baseline">
          <span className="text-3xl font-extrabold text-white tracking-tight">
            {stats.totalUnits}
          </span>
          <span className="ml-1.5 text-lg font-medium text-emerald-400">Bağımsız</span>
        </div>
        <p className="mt-2 text-xs text-slate-500">Daire, dükkan, depo ve çatı piyesi</p>
      </div>
    </div>
  );
};
