import React, { useState } from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { calculateOwnerSummaries } from '../../utils/calculations';
import { Owner, OwnerType } from '../../types/project';
import { Plus, Trash2, Edit2, Check, X, Shield, User, Users } from 'lucide-react';

const OWNER_TYPES: { value: OwnerType; label: string; icon: any }[] = [
  { value: 'contractor', label: 'Müteahhit', icon: Shield },
  { value: 'landowner', label: 'Arsa Sahibi', icon: User },
  { value: 'common', label: 'Ortak Alan', icon: Users },
];

const PRESET_COLORS = [
  '#1e3a8a', // Dark Navy
  '#d97706', // Amber/Gold
  '#0d9488', // Teal
  '#2563eb', // Blue
  '#059669', // Emerald
  '#7c3aed', // Purple
  '#db2777', // Pink
  '#dc2626', // Red
  '#94a3b8', // Slate (Default for common)
];

export const OwnerPanel: React.FC = () => {
  const { project, updateOwner } = useOfferDesignerStore();
  const [editingId, setEditingId] = useState<string | null>(null);

  // Edit Owner state
  const [editColor, setEditColor] = useState('');

  if (!project) return null;

  const summaries = calculateOwnerSummaries(project.owners, project.floors);

  const startEdit = (owner: Owner) => {
    setEditingId(owner.id);
    setEditColor(owner.color);
  };

  const saveEdit = (owner: Owner) => {
    updateOwner({
      ...owner,
      color: editColor,
    });
    setEditingId(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-wider">
          Hak Sahipleri & Pay Dağılımı
        </h3>
        <span className="text-[10px] text-brand-navy-500 italic">
          (Sadece renk değiştirebilirsiniz)
        </span>
      </div>

      {/* Owners List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {project.owners.map((owner) => {
          const summary = summaries.find((s) => s.ownerId === owner.id);
          const isEditing = editingId === owner.id;
          const TypeIcon = OWNER_TYPES.find((t) => t.value === owner.type)?.icon || User;
          const roleLabel = OWNER_TYPES.find((t) => t.value === owner.type)?.label || '';

          return (
            <div
              key={owner.id}
              className={`p-2.5 rounded-xl border transition-all ${
                isEditing ? 'bg-brand-sand-50 border-brand-navy-200' : 'bg-brand-sand-50/50 border-brand-sand-200'
              }`}
            >
              {isEditing ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                      {PRESET_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setEditColor(c)}
                          className={`w-3.5 h-3.5 rounded-full border transition-all ${
                            editColor === c ? 'border-brand-navy-950 scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 hover:bg-red-50 text-red-500 rounded"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => saveEdit(owner)}
                        className="p-1 hover:bg-green-50 text-green-600 rounded"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: owner.color }}
                      />
                      <div className="truncate">
                        <span className="text-xs font-bold text-brand-navy-950 truncate block max-w-[120px] md:max-w-[140px]">
                          {owner.name}
                        </span>
                        <span className="flex items-center gap-1 text-[8px] font-medium text-brand-navy-500 uppercase mt-0.5">
                          <TypeIcon className="w-2.5 h-2.5" />
                          {roleLabel}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => startEdit(owner)}
                        className="p-1 text-brand-navy-400 hover:text-brand-navy-800 rounded transition-colors"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Summary Metrics */}
                  {/* Summary Metrics */}
                  {owner.type === 'landowner' ? (
                    <div className="flex flex-col gap-1.5 mt-2 pt-1.5 border-t border-brand-sand-200/50 text-[10px] text-brand-navy-600">
                      {(() => {
                        const ls = project.landownerShares?.find(s => s.id === owner.id);
                        const oldShare = ls?.oldSharePercent || 0;
                        const newShare = summary?.calculatedSharePercent || 0;
                        const diffShare = newShare - oldShare;
                        
                        const oldGross = ls?.oldGrossM2 || 0;
                        const newGross = summary?.totalGrossM2 || 0;
                        const diffGross = newGross - oldGross;

                        return (
                          <>
                            <div className="grid grid-cols-3 gap-1">
                              <div>
                                <span className="text-brand-navy-400 block text-[8px] uppercase">Eski Pay</span>
                                <span className="font-bold">%{oldShare.toFixed(2)}</span>
                              </div>
                              <div>
                                <span className="text-brand-navy-400 block text-[8px] uppercase">Yeni Pay</span>
                                <span className="font-bold text-brand-navy-800">%{newShare.toFixed(2)}</span>
                              </div>
                              <div>
                                <span className="text-brand-navy-400 block text-[8px] uppercase">Fark</span>
                                <span className={`font-bold ${diffShare > 0 ? 'text-green-600' : diffShare < 0 ? 'text-red-500' : ''}`}>
                                  {diffShare > 0 ? '+%' : diffShare < 0 ? '-%' : '%'}{Math.abs(diffShare).toFixed(2)}
                                </span>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-1">
                              <div>
                                <span className="text-brand-navy-400 block text-[8px] uppercase">Eski Brüt</span>
                                <span className="font-bold">{oldGross.toFixed(2)} m²</span>
                              </div>
                              <div>
                                <span className="text-brand-navy-400 block text-[8px] uppercase">Yeni Brüt</span>
                                <span className="font-bold text-brand-navy-800">{newGross.toFixed(2)} m²</span>
                              </div>
                              <div>
                                <span className="text-brand-navy-400 block text-[8px] uppercase">Fark</span>
                                <span className={`font-bold ${diffGross > 0 ? 'text-green-600' : diffGross < 0 ? 'text-red-500' : ''}`}>
                                  {diffGross > 0 ? '+' : diffGross < 0 ? '-' : ''}{Math.abs(diffGross).toFixed(2)} m²
                                </span>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1 mt-2 pt-1.5 border-t border-brand-sand-200/50 text-[10px] text-brand-navy-600">
                      <div>
                        <span className="text-brand-navy-400 block text-[8px] uppercase">Brüt</span>
                        <span className="font-bold">{summary?.totalGrossM2 || 0} m²</span>
                      </div>
                      <div>
                        <span className="text-brand-navy-400 block text-[8px] uppercase">Net</span>
                        <span className="font-bold">{summary?.totalNetM2 || 0} m²</span>
                      </div>
                      <div>
                        <span className="text-brand-navy-400 block text-[8px] uppercase">Oran</span>
                        <span className="font-bold text-brand-navy-800">
                          {owner.type === 'common' ? 'Ortak' : `%${summary?.calculatedSharePercent || 0}`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
