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
  const { project, addOwner, updateOwner, deleteOwner } = useOfferDesignerStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New Owner Form state
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<OwnerType>('landowner');
  const [newColor, setNewColor] = useState(PRESET_COLORS[1]);

  // Edit Owner state
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<OwnerType>('landowner');
  const [editColor, setEditColor] = useState('');

  if (!project) return null;

  const summaries = calculateOwnerSummaries(project.owners, project.floors);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addOwner({
      name: newName,
      type: newType,
      color: newColor,
    });
    setNewName('');
    setIsAdding(false);
  };

  const startEdit = (owner: Owner) => {
    setEditingId(owner.id);
    setEditName(owner.name);
    setEditType(owner.type);
    setEditColor(owner.color);
  };

  const saveEdit = (id: string) => {
    if (!editName.trim()) return;
    updateOwner({
      id,
      name: editName,
      type: editType,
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
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 bg-brand-navy-50 text-brand-navy-800 rounded-lg hover:bg-brand-navy-100 transition-colors"
          title="Hak Sahibi Ekle"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Add Owner Form */}
      {isAdding && (
        <form onSubmit={handleAdd} className="bg-brand-sand-50 p-3 rounded-xl border border-brand-sand-200 mb-3 space-y-2.5">
          <div>
            <label className="block text-[10px] font-bold text-brand-navy-800 uppercase mb-1">Ad Soyad / Unvan</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full text-xs border border-brand-sand-200 rounded-lg p-1.5 bg-white text-brand-navy-950 focus:outline-none focus:border-brand-navy-500"
              placeholder="Örn: Mehmet Özkan"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-brand-navy-800 uppercase mb-1">Tip</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as OwnerType)}
                className="w-full text-xs border border-brand-sand-200 rounded-lg p-1.5 bg-white text-brand-navy-950 focus:outline-none"
              >
                <option value="landowner">Arsa Sahibi</option>
                <option value="contractor">Müteahhit</option>
                <option value="common">Ortak Alan</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-brand-navy-800 uppercase mb-1">Renk Seçin</label>
              <div className="flex flex-wrap gap-1 mt-0.5">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    className={`w-4 h-4 rounded-full border transition-all ${
                      newColor === c ? 'border-brand-navy-950 scale-125' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-[10px] font-bold text-brand-navy-500 hover:text-brand-navy-800 px-2 py-1"
            >
              İptal
            </button>
            <button
              type="submit"
              className="bg-brand-navy-800 hover:bg-brand-navy-950 text-white text-[10px] font-bold px-3 py-1 rounded-md"
            >
              Ekle
            </button>
          </div>
        </form>
      )}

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
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 text-xs border border-brand-sand-200 rounded-lg p-1 bg-white text-brand-navy-950 focus:outline-none"
                    />
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value as OwnerType)}
                      className="text-xs border border-brand-sand-200 rounded-lg p-1 bg-white text-brand-navy-950 focus:outline-none"
                    >
                      <option value="landowner">Arsa Sahibi</option>
                      <option value="contractor">Müteahhit</option>
                      <option value="common">Ortak Alan</option>
                    </select>
                  </div>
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
                        onClick={() => saveEdit(owner.id)}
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
                      {/* Show delete only if not the last landowner/contractor and not the common area */}
                      {owner.type !== 'common' && (
                        <button
                          onClick={() => deleteOwner(owner.id)}
                          className="p-1 text-brand-navy-400 hover:text-red-500 rounded transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Summary Metrics */}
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
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
